import type { ReactNode } from 'react';

interface Props {
  isAdmin: boolean;
  label: string;
  onEdit: () => void;
  children: ReactNode;
}

/** Same visual language as AdminEditableSection, but for fields that are
 * always shown (no hide/show toggle) — e.g. page headings, button labels. */
export default function AdminEditBar({ isAdmin, label, onEdit, children }: Props) {
  if (!isAdmin) return <>{children}</>;

  return (
    <div className="relative rounded-2xl border-2 border-dashed border-[var(--color-sky-200)]">
      <div className="flex items-center gap-2 px-3 py-2 border-b-2 border-dashed border-inherit">
        <span className="badge badge-admin">Admin</span>
        <span className="text-xs font-semibold text-[var(--color-ink-800)]">{label}</span>
        <button
          type="button"
          className="btn btn-secondary !py-1 !px-3 !text-xs ml-auto"
          onClick={onEdit}
        >
          Edit
        </button>
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}
