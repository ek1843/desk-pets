interface Props {
  label: string;
  percentage: number;
  voteCount: number;
  highlight?: boolean;
}

export default function ProgressBar({ label, percentage, voteCount, highlight }: Props) {
  const rounded = Math.round(percentage);
  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="font-semibold text-[var(--color-ink-900)]">{label}</span>
        <span className="text-[var(--color-ink-700)]">
          {voteCount} vote{voteCount === 1 ? '' : 's'}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${rounded}%`}
        className="relative h-7 rounded-full bg-[var(--color-sky-100)] overflow-hidden border border-[var(--color-sky-200)]"
      >
        <div
          className={
            'h-full rounded-full flex items-center justify-end px-2 transition-[width] duration-500 ease-out ' +
            (highlight ? 'bg-[var(--color-primary-600)]' : 'bg-[var(--color-primary-400)]')
          }
          style={{ width: `${Math.max(rounded, rounded > 0 ? 8 : 0)}%` }}
        >
          {rounded >= 12 && (
            <span className="text-xs font-bold text-white">{rounded}%</span>
          )}
        </div>
        {rounded < 12 && (
          <span className="absolute inset-y-0 left-2 flex items-center text-xs font-bold text-[var(--color-ink-800)]">
            {rounded}%
          </span>
        )}
      </div>
    </div>
  );
}
