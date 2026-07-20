import { useAdmin } from '../../context/AdminContext';

export default function AdminBanner() {
  const { isAdmin, exitAdminMode } = useAdmin();

  if (!isAdmin) return null;

  return (
    <div
      role="status"
      className="bg-[var(--color-ink-900)] text-white text-sm"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center gap-2 justify-between">
        <span className="flex items-center gap-2">
          <span className="badge badge-admin bg-white/15">● Admin Mode active</span>
          <span className="text-white/80 hidden sm:inline">
            Editing controls are visible. Use Ctrl+Shift+Right-click to exit anytime.
          </span>
        </span>
        <button
          type="button"
          onClick={exitAdminMode}
          className="btn !py-1 !px-3 !text-xs bg-white/10 hover:bg-white/20 text-white"
        >
          Exit Admin Mode
        </button>
      </div>
    </div>
  );
}
