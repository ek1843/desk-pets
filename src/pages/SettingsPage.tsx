import { useState } from 'react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/common/ConfirmDialog';
import PageManagement from './settings/PageManagement';
import VotingLogs from './settings/VotingLogs';

function SettingsSection({
  title,
  description,
  children,
  defaultOpen = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="card group">
      <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg">{title}</h2>
          {description && <p className="text-sm text-[var(--color-ink-700)] mt-0.5">{description}</p>}
        </div>
        <span
          aria-hidden="true"
          className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center border border-[var(--color-sky-200)] transition-transform group-open:rotate-180"
        >
          ⌄
        </span>
      </summary>
      <div className="px-5 pb-5 border-t border-[var(--color-sky-100)] pt-4">{children}</div>
    </details>
  );
}

export default function SettingsPage() {
  const { repository, refresh } = useData();
  const { showToast } = useToast();
  const [confirmingReset, setConfirmingReset] = useState(false);

  async function handleReset() {
    await repository.resetToSeed();
    await refresh();
    setConfirmingReset(false);
    showToast('Demo data reset to seed content.');
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold">Settings</h1>
        <p className="text-sm text-[var(--color-ink-700)] mt-1">
          Only visible while Admin Mode is active. Regular visitors are redirected to Home.
        </p>
      </div>

      <SettingsSection
        title="Page management"
        description="Rename navigation labels, show or hide pages, and view routes."
        defaultOpen
      >
        <PageManagement />
      </SettingsSection>

      <SettingsSection title="Logs" description="Review activity recorded by the application.">
        <details open className="border border-[var(--color-sky-100)] rounded-xl">
          <summary className="cursor-pointer list-none px-4 py-3 font-semibold">
            Voting logs
          </summary>
          <div className="px-4 pb-4 pt-1">
            <VotingLogs />
          </div>
        </details>
      </SettingsSection>

      <SettingsSection title="Prototype data" description="Utilities for demoing this prototype.">
        <p className="text-sm text-[var(--color-ink-700)] mb-3">
          Resets all page content, candidates, and votes back to the original seed data stored in
          this browser. This cannot be undone.
        </p>
        <button type="button" className="btn btn-danger" onClick={() => setConfirmingReset(true)}>
          Reset demo data
        </button>
      </SettingsSection>

      {confirmingReset && (
        <ConfirmDialog
          title="Reset demo data?"
          message="This will erase all local changes — content edits, candidates, uploaded files, and votes — and restore the original seed data. This cannot be undone."
          confirmLabel="Reset data"
          destructive
          onConfirm={handleReset}
          onCancel={() => setConfirmingReset(false)}
        />
      )}
    </div>
  );
}
