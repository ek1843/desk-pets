import { useEffect, useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { ALL_PAGE_IDS } from '../../data/pageDefinitions';
import type { PageId } from '../../types';

export default function PageManagement() {
  const { appData, repository, refresh } = useData();
  const { showToast } = useToast();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!appData) return;
    const next: Record<string, string> = {};
    for (const id of ALL_PAGE_IDS) next[id] = appData.pages[id].menuLabel;
    setDrafts(next);
  }, [appData]);

  if (!appData) return null;

  async function handleSaveName(pageId: PageId) {
    const trimmed = (drafts[pageId] ?? '').trim();
    if (!trimmed) {
      showToast('Menu name cannot be empty.', 'error');
      return;
    }
    await repository.updatePageConfig(pageId, { menuLabel: trimmed });
    await refresh();
    showToast('Menu name saved.');
  }

  async function handleRestoreDefault(pageId: PageId) {
    const defaultLabel = appData!.pages[pageId].defaultMenuLabel;
    await repository.updatePageConfig(pageId, { menuLabel: defaultLabel });
    await refresh();
    setDrafts((d) => ({ ...d, [pageId]: defaultLabel }));
    showToast('Menu name restored to default.');
  }

  async function handleToggleVisible(pageId: PageId) {
    const page = appData!.pages[pageId];
    if (pageId === 'home') {
      showToast('Home cannot be hidden.', 'error');
      return;
    }
    if (pageId === 'settings') return;
    await repository.updatePageConfig(pageId, { visible: !page.visible });
    await refresh();
    showToast(page.visible ? 'Page hidden from navigation.' : 'Page shown in navigation.');
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--color-ink-700)]">
        Rename navigation labels, control visibility, and view each page's stable route. Routes
        never change when you rename a page.
      </p>

      <div className="overflow-x-auto rounded-2xl border border-[var(--color-sky-100)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--color-cloud-50)] text-left">
              <th scope="col" className="px-4 py-3 font-semibold">Page</th>
              <th scope="col" className="px-4 py-3 font-semibold">Route</th>
              <th scope="col" className="px-4 py-3 font-semibold">Menu display name</th>
              <th scope="col" className="px-4 py-3 font-semibold">Visibility</th>
              <th scope="col" className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {ALL_PAGE_IDS.map((id) => {
              const page = appData.pages[id];
              const draft = drafts[id] ?? page.menuLabel;
              const isDirty = draft.trim() !== page.menuLabel;
              const lockedVisibility = id === 'home' || id === 'settings';

              return (
                <tr key={id} className="border-t border-[var(--color-sky-100)] align-top">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink-900)]">
                    {page.defaultMenuLabel}
                  </td>
                  <td className="px-4 py-3">
                    <code className="text-xs bg-[var(--color-cloud-50)] px-1.5 py-0.5 rounded">
                      {page.route}
                    </code>
                  </td>
                  <td className="px-4 py-3">
                    <label htmlFor={`menu-name-${id}`} className="sr-only">
                      Menu display name for {page.defaultMenuLabel}
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      <input
                        id={`menu-name-${id}`}
                        className="field-input max-w-[200px]"
                        value={draft}
                        onChange={(e) => setDrafts((d) => ({ ...d, [id]: e.target.value }))}
                      />
                      {page.menuLabel !== page.defaultMenuLabel && (
                        <button
                          type="button"
                          className="btn btn-ghost !py-1 !px-2 !text-xs"
                          onClick={() => handleRestoreDefault(id)}
                        >
                          Restore default
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {id === 'settings' ? (
                      <span className="text-xs text-[var(--color-ink-700)]">
                        Visible only in Admin Mode
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={
                          'btn !py-1 !px-3 !text-xs ' +
                          (page.visible ? 'btn-secondary' : 'btn-danger')
                        }
                        onClick={() => handleToggleVisible(id)}
                        disabled={lockedVisibility}
                        aria-pressed={page.visible}
                        title={id === 'home' ? 'Home cannot be hidden' : undefined}
                      >
                        {page.visible ? 'Visible' : 'Hidden'}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      className="btn btn-primary !py-1 !px-3 !text-xs"
                      onClick={() => handleSaveName(id)}
                      disabled={!isDirty}
                    >
                      Save
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
