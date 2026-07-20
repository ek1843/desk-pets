import { useEffect, useMemo, useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatEasternDateTime, monthKeyToLabel } from '../../utils/dateTime';
import { toCsv, downloadCsv } from '../../utils/csvExport';
import EmptyState from '../../components/common/EmptyState';
import type { VoteRecord } from '../../types';

type SortKey = 'date' | 'candidate' | 'name' | 'location';
const PAGE_SIZE = 25;

export default function VotingLogs() {
  const { appData, repository } = useData();
  const { showToast } = useToast();

  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [searchText, setSearchText] = useState('');
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    repository.listVotingMonths().then(setAvailableMonths);
  }, [appData, repository]);

  useEffect(() => {
    let cancelled = false;
    repository
      .listVotes({
        months: selectedMonths.length > 0 ? selectedMonths : undefined,
        searchText,
      })
      .then((result) => {
        if (!cancelled) {
          setVotes(result);
          setPage(1);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [appData, selectedMonths, searchText, repository]);

  const sortedVotes = useMemo(() => {
    const copy = [...votes];
    const dir = sortDir === 'asc' ? 1 : -1;
    copy.sort((a, b) => {
      switch (sortKey) {
        case 'date':
          return (new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()) * dir;
        case 'candidate':
          return a.candidateNameSnapshot.localeCompare(b.candidateNameSnapshot) * dir;
        case 'name':
          return a.voterName.localeCompare(b.voterName) * dir;
        case 'location':
          return a.voterLocation.localeCompare(b.voterLocation) * dir;
        default:
          return 0;
      }
    });
    return copy;
  }, [votes, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedVotes.length / PAGE_SIZE));
  const pagedVotes = sortedVotes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'date' ? 'desc' : 'asc');
    }
  }

  function sortIndicator(key: SortKey) {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' ▲' : ' ▼';
  }

  function toggleMonth(month: string) {
    setSelectedMonths((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month],
    );
  }

  function handleExport() {
    if (sortedVotes.length === 0) {
      showToast('No matching records to export.', 'error');
      return;
    }
    const csv = toCsv(
      ['Date/Time ET', 'Voted Option', 'Voter Name', 'Voter Location'],
      sortedVotes.map((v) => [
        formatEasternDateTime(v.submittedAt),
        v.candidateNameSnapshot,
        v.voterName,
        v.voterLocation,
      ]),
    );
    downloadCsv(`voting-log-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    showToast('CSV export downloaded.');
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="field-label">Filter by month</p>
        {availableMonths.length === 0 ? (
          <p className="text-sm text-[var(--color-ink-700)]">No votes have been recorded yet.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2 mb-2">
              {availableMonths.map((month) => {
                const active = selectedMonths.includes(month);
                return (
                  <button
                    key={month}
                    type="button"
                    onClick={() => toggleMonth(month)}
                    aria-pressed={active}
                    className={
                      'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ' +
                      (active
                        ? 'bg-[var(--color-primary-600)] text-white border-[var(--color-primary-600)]'
                        : 'bg-white text-[var(--color-ink-800)] border-[var(--color-sky-200)] hover:bg-[var(--color-sky-100)]')
                    }
                  >
                    {monthKeyToLabel(month)}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-ghost !py-1 !px-2 !text-xs"
                onClick={() => setSelectedMonths(availableMonths)}
              >
                Select all
              </button>
              <button
                type="button"
                className="btn btn-ghost !py-1 !px-2 !text-xs"
                onClick={() => setSelectedMonths([])}
              >
                Clear selection
              </button>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3 justify-between">
        <div className="min-w-56 flex-1">
          <label htmlFor="voting-log-search" className="field-label">
            Search
          </label>
          <input
            id="voting-log-search"
            type="search"
            className="field-input"
            placeholder="Search by candidate, voter name, or location"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleExport}>
          Export CSV
        </button>
      </div>

      <p className="text-sm text-[var(--color-ink-700)]" aria-live="polite">
        {sortedVotes.length} matching record{sortedVotes.length === 1 ? '' : 's'}
      </p>

      {sortedVotes.length === 0 ? (
        <EmptyState
          title="No votes match these filters"
          description="Try clearing the search text or selecting different months."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-[var(--color-sky-100)]">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--color-cloud-50)] text-left">
                  {(
                    [
                      ['date', 'Date/Time ET'],
                      ['candidate', 'Voted Option'],
                      ['name', 'Voter Name'],
                      ['location', 'Voter Location'],
                    ] as [SortKey, string][]
                  ).map(([key, label]) => (
                    <th key={key} scope="col" className="px-4 py-3 font-semibold">
                      <button
                        type="button"
                        className="font-semibold hover:underline"
                        onClick={() => toggleSort(key)}
                      >
                        {label}
                        {sortIndicator(key)}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pagedVotes.map((vote) => (
                  <tr key={vote.id} className="border-t border-[var(--color-sky-100)]">
                    <td className="px-4 py-3 whitespace-nowrap">{formatEasternDateTime(vote.submittedAt)}</td>
                    <td className="px-4 py-3">{vote.candidateNameSnapshot}</td>
                    <td className="px-4 py-3">{vote.voterName}</td>
                    <td className="px-4 py-3">{vote.voterLocation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                className="btn btn-secondary !py-1 !px-3 !text-xs"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span className="text-[var(--color-ink-700)]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary !py-1 !px-3 !text-xs"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
