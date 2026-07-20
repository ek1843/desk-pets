import type { Candidate } from '../../types';
import ProgressBar from '../common/ProgressBar';

interface Props {
  candidate: Candidate;
  voteButtonText: string;
  isAdmin: boolean;
  showResults: boolean;
  voteCount: number;
  percentage: number;
  isLeading: boolean;
  onVote: () => void;
  onEdit: () => void;
  onToggleVisible: () => void;
  onDelete: () => void;
}

export default function CandidateCard({
  candidate,
  voteButtonText,
  isAdmin,
  showResults,
  voteCount,
  percentage,
  isLeading,
  onVote,
  onEdit,
  onToggleVisible,
  onDelete,
}: Props) {
  if (!isAdmin && !candidate.visible) return null;

  return (
    <div
      className={
        'card flex flex-col overflow-hidden ' +
        (isAdmin && !candidate.visible ? 'opacity-50 border-dashed' : '')
      }
    >
      {isAdmin && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-[var(--color-cloud-50)] border-b border-[var(--color-sky-100)]">
          <span className="badge badge-admin">Admin</span>
          {!candidate.visible && (
            <span className="badge bg-[var(--color-danger-100)] text-[var(--color-danger-600)]">Hidden</span>
          )}
          <div className="ml-auto flex gap-1.5">
            <button className="btn btn-secondary !py-1 !px-2.5 !text-xs" onClick={onEdit}>
              Edit
            </button>
            <button className="btn btn-secondary !py-1 !px-2.5 !text-xs" onClick={onToggleVisible}>
              {candidate.visible ? 'Hide' : 'Show'}
            </button>
            <button className="btn btn-danger !py-1 !px-2.5 !text-xs" onClick={onDelete}>
              Delete
            </button>
          </div>
        </div>
      )}

      <div className="aspect-square w-full bg-[var(--color-cloud-50)]">
        {candidate.imageSrc ? (
          <img
            src={candidate.imageSrc}
            alt={candidate.imageAlt}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-sm text-[var(--color-ink-700)]">
            No image uploaded
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-full bg-[var(--color-primary-600)] text-white text-xs font-bold flex items-center justify-center shrink-0"
          >
            {candidate.displayOrder}
          </span>
          <h3 className="font-display font-bold text-lg leading-tight">{candidate.name}</h3>
        </div>
        <p className="text-sm text-[var(--color-ink-800)] flex-1">{candidate.description}</p>

        <div className="mt-2">
          {showResults ? (
            <ProgressBar
              label="Current result"
              percentage={percentage}
              voteCount={voteCount}
              highlight={isLeading}
            />
          ) : (
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={onVote}
              aria-label={`${voteButtonText} — ${candidate.name}`}
            >
              {voteButtonText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
