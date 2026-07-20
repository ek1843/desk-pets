import type { ReactNode } from 'react';

interface Props {
  isAdmin: boolean;
  visible: boolean;
  label: string;
  onToggleVisible: () => void;
  onEdit?: () => void;
  editLabel?: string;
  children: ReactNode;
}

export default function AdminEditableSection({
  isAdmin,
  visible,
  label,
  onToggleVisible,
  onEdit,
  editLabel = 'Edit',
  children,
}: Props) {
  // Regular users never see hidden sections, and no gap is left behind.
  if (!isAdmin && !visible) return null;

  if (!isAdmin) {
    return <>{children}</>;
  }

  return (
    <div
      className={
        'relative rounded-2xl border-2 border-dashed transition-colors ' +
        (visible ? 'border-[var(--color-sky-200)]' : 'border-[var(--color-danger-100)] bg-[var(--color-danger-100)]/20')
      }
    >
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b-2 border-dashed border-inherit">
        <span className="badge badge-admin">Admin</span>
        <span className="text-xs font-semibold text-[var(--color-ink-800)]">{label}</span>
        {!visible && (
          <span className="badge bg-[var(--color-danger-100)] text-[var(--color-danger-600)]">Hidden</span>
        )}
        <div className="ml-auto flex gap-2">
          {onEdit && (
            <button type="button" className="btn btn-secondary !py-1 !px-3 !text-xs" onClick={onEdit}>
              {editLabel}
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary !py-1 !px-3 !text-xs"
            onClick={onToggleVisible}
            aria-pressed={visible}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>
      <div className={'p-3 ' + (visible ? '' : 'opacity-50')}>{children}</div>
    </div>
  );
}
