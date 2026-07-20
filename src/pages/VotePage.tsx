import { useEffect, useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { currentVotingMonthKey, nowIso } from '../utils/dateTime';
import { generateId } from '../utils/ids';
import AdminEditBar from '../components/common/AdminEditBar';
import RichTextRenderer from '../components/common/RichTextRenderer';
import RichTextEditor from '../components/common/RichTextEditor';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import CandidateCard from '../components/vote/CandidateCard';
import VoteModal from '../components/vote/VoteModal';
import CandidateEditorModal from '../components/vote/CandidateEditorModal';
import type { Candidate, VoteRecord } from '../types';

export default function VotePage() {
  const { appData, repository, refresh } = useData();
  const { isAdmin } = useAdmin();
  const { showToast } = useToast();

  const votingMonth = useMemo(() => currentVotingMonthKey(), []);

  const [hasVoted, setHasVoted] = useState(false);
  const [results, setResults] = useState<Map<string, number>>(new Map());
  const [votingCandidate, setVotingCandidate] = useState<Candidate | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [deletingCandidate, setDeletingCandidate] = useState<Candidate | null>(null);

  const [editingField, setEditingField] = useState<null | 'heading' | 'intro' | 'voteButton'>(
    null,
  );
  const [headingDraft, setHeadingDraft] = useState('');
  const [introDraft, setIntroDraft] = useState('');
  const [voteButtonDraft, setVoteButtonDraft] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [voted, res] = await Promise.all([
        repository.hasVotedThisMonth(votingMonth),
        repository.getResultsForMonth(votingMonth),
      ]);
      if (!cancelled) {
        setHasVoted(voted);
        setResults(res);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [appData, votingMonth, repository]);

  if (!appData) return null;

  const candidates = [...appData.candidates]
    .filter((c) => c.votingPeriod === votingMonth)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const totalVotes = [...results.values()].reduce((sum, n) => sum + n, 0);
  let leadingId: string | null = null;
  if (totalVotes > 0) {
    let max = -1;
    for (const [id, count] of results.entries()) {
      if (count > max) {
        max = count;
        leadingId = id;
      }
    }
  }

  function startEdit(field: 'heading' | 'intro' | 'voteButton') {
    if (field === 'heading') setHeadingDraft(appData!.votePage.heading);
    if (field === 'intro') setIntroDraft(appData!.votePage.introHtml);
    if (field === 'voteButton') setVoteButtonDraft(appData!.votePage.voteButtonText);
    setEditingField(field);
  }

  async function saveHeading() {
    await repository.updateVotePageContent({ heading: headingDraft });
    await refresh();
    setEditingField(null);
    showToast('Heading saved.');
  }

  async function saveIntro() {
    await repository.updateVotePageContent({ introHtml: introDraft });
    await refresh();
    setEditingField(null);
    showToast('Introduction saved.');
  }

  async function saveVoteButton() {
    await repository.updateVotePageContent({ voteButtonText: voteButtonDraft });
    await refresh();
    setEditingField(null);
    showToast('Vote button text saved.');
  }

  async function handleAddCandidate() {
    const maxOrder = candidates.reduce((m, c) => Math.max(m, c.displayOrder), 0);
    const newCandidate: Candidate = {
      id: generateId('candidate'),
      votingPeriod: votingMonth,
      displayOrder: maxOrder + 1,
      name: 'New candidate',
      description: '',
      imageSrc: null,
      imageAlt: '',
      visible: true,
    };
    await repository.upsertCandidate(newCandidate);
    await refresh();
    setEditingCandidate(newCandidate);
    showToast('Candidate added — fill in the details.');
  }

  async function handleSaveCandidate(updated: Candidate) {
    await repository.upsertCandidate(updated);
    await refresh();
    setEditingCandidate(null);
    showToast('Candidate saved.');
  }

  async function handleToggleCandidateVisible(candidate: Candidate) {
    await repository.upsertCandidate({ ...candidate, visible: !candidate.visible });
    await refresh();
    showToast('Candidate visibility updated.');
  }

  async function handleConfirmDelete() {
    if (!deletingCandidate) return;
    await repository.deleteCandidate(deletingCandidate.id);
    await refresh();
    setDeletingCandidate(null);
    showToast('Candidate deleted.');
  }

  async function handleVoteSubmit(voterName: string, voterLocation: string) {
    if (!votingCandidate) return;
    const record: VoteRecord = {
      id: generateId('vote'),
      candidateId: votingCandidate.id,
      candidateNameSnapshot: votingCandidate.name,
      voterName,
      voterLocation,
      submittedAt: nowIso(),
      votingMonth,
      browserVoteId: repository.getBrowserVoteId(),
    };
    await repository.submitVote(record);
    await refresh();
    setHasVoted(true);
  }

  return (
    <div className="space-y-8">
      <AdminEditBar isAdmin={isAdmin} label="Page heading" onEdit={() => startEdit('heading')}>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-center">
          {appData.votePage.heading}
        </h1>
      </AdminEditBar>

      {isAdmin && editingField === 'heading' && (
        <div className="card p-4 space-y-3 max-w-2xl mx-auto">
          <label htmlFor="vote-heading" className="field-label">
            Heading text
          </label>
          <input
            id="vote-heading"
            className="field-input"
            value={headingDraft}
            onChange={(e) => setHeadingDraft(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <button className="btn btn-secondary" onClick={() => setEditingField(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={saveHeading} disabled={!headingDraft.trim()}>
              Save
            </button>
          </div>
        </div>
      )}

      <AdminEditBar isAdmin={isAdmin} label="Introduction" onEdit={() => startEdit('intro')}>
        <RichTextRenderer
          html={appData.votePage.introHtml}
          className="text-center max-w-2xl mx-auto text-[var(--color-ink-800)]"
        />
      </AdminEditBar>

      {isAdmin && editingField === 'intro' && (
        <div className="card p-4 space-y-3 max-w-2xl mx-auto">
          <p className="field-label">Introductory rich text</p>
          <RichTextEditor
            value={introDraft}
            onChange={setIntroDraft}
            ariaLabel="Vote page introduction"
            resetKey="vote-intro"
          />
          <div className="flex gap-2 justify-end">
            <button className="btn btn-secondary" onClick={() => setEditingField(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={saveIntro}>
              Save
            </button>
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="max-w-2xl mx-auto space-y-3">
          <AdminEditBar isAdmin={isAdmin} label="Vote button text" onEdit={() => startEdit('voteButton')}>
            <p className="text-sm text-center">
              Current text: <strong>{appData.votePage.voteButtonText}</strong>
            </p>
          </AdminEditBar>
          {editingField === 'voteButton' && (
            <div className="card p-4 space-y-3">
              <label htmlFor="vote-button-text" className="field-label">
                Button text
              </label>
              <input
                id="vote-button-text"
                className="field-input"
                value={voteButtonDraft}
                onChange={(e) => setVoteButtonDraft(e.target.value)}
              />
              <div className="flex gap-2 justify-end">
                <button className="btn btn-secondary" onClick={() => setEditingField(null)}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={saveVoteButton}
                  disabled={!voteButtonDraft.trim()}
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {hasVoted && (
        <p
          role="status"
          className="text-center text-sm font-medium text-[var(--color-success-600)] bg-[var(--color-success-100)] rounded-xl py-2 px-4 max-w-md mx-auto"
        >
          You've already voted this month — thanks for participating! Results are shown below.
        </p>
      )}

      {isAdmin && (
        <div className="flex justify-end">
          <button type="button" className="btn btn-secondary" onClick={handleAddCandidate}>
            + Add candidate
          </button>
        </div>
      )}

      {candidates.length === 0 ? (
        <EmptyState
          title="No candidates yet"
          description={
            isAdmin
              ? 'Add this month\u2019s desk pet candidates to get voting started.'
              : 'Check back soon — voting will open once candidates are announced.'
          }
          action={
            isAdmin && (
              <button type="button" className="btn btn-primary" onClick={handleAddCandidate}>
                + Add candidate
              </button>
            )
          }
        />
      ) : (
        <div
          className="grid gap-6"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}
        >
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              voteButtonText={appData.votePage.voteButtonText}
              isAdmin={isAdmin}
              showResults={hasVoted}
              voteCount={results.get(candidate.id) ?? 0}
              percentage={
                totalVotes > 0 ? ((results.get(candidate.id) ?? 0) / totalVotes) * 100 : 0
              }
              isLeading={leadingId === candidate.id}
              onVote={() => setVotingCandidate(candidate)}
              onEdit={() => setEditingCandidate(candidate)}
              onToggleVisible={() => handleToggleCandidateVisible(candidate)}
              onDelete={() => setDeletingCandidate(candidate)}
            />
          ))}
        </div>
      )}

      {votingCandidate && (
        <VoteModal
          candidate={votingCandidate}
          onSubmit={handleVoteSubmit}
          onClose={() => setVotingCandidate(null)}
        />
      )}

      {editingCandidate && (
        <CandidateEditorModal
          candidate={editingCandidate}
          onSave={handleSaveCandidate}
          onClose={() => setEditingCandidate(null)}
        />
      )}

      {deletingCandidate && (
        <ConfirmDialog
          title="Delete candidate?"
          message={`This permanently removes "${deletingCandidate.name}" from this month's ballot. Past votes for this candidate remain in the voting logs.`}
          confirmLabel="Delete candidate"
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingCandidate(null)}
        />
      )}
    </div>
  );
}
