import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import PdfViewer from '../common/PdfViewer';
import PdfUploader from '../common/PdfUploader';
import type { PageId } from '../../types';

interface Props {
  pageId: Extract<PageId, 'referral' | 'offers' | 'tbd'>;
}

export default function PdfManagedPage({ pageId }: Props) {
  const { appData, repository, refresh } = useData();
  const { isAdmin } = useAdmin();
  const { showToast } = useToast();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  if (!appData) return null;
  const page = appData.pages[pageId];
  const pdfData = appData.pdfPages[pageId];

  async function handleSaveName() {
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    await repository.updatePageConfig(pageId, { menuLabel: trimmed });
    await refresh();
    setEditingName(false);
    showToast('Menu name saved.');
  }

  async function handleRestoreDefault() {
    await repository.updatePageConfig(pageId, { menuLabel: page.defaultMenuLabel });
    await refresh();
    setNameDraft(page.defaultMenuLabel);
    showToast('Menu name restored to default.');
  }

  async function handleToggleVisible() {
    await repository.updatePageConfig(pageId, { visible: !page.visible });
    await refresh();
    showToast(page.visible ? 'Page hidden from navigation.' : 'Page shown in navigation.');
  }

  async function handleUpload(dataUrl: string, fileName: string, uploadedAt: string) {
    await repository.updatePdfPage(pageId, { pdfDataUrl: dataUrl, fileName, uploadedAt });
    await refresh();
    showToast('PDF uploaded.');
  }

  async function handleRemove() {
    await repository.updatePdfPage(pageId, { pdfDataUrl: null, fileName: null, uploadedAt: null });
    await refresh();
    showToast('PDF removed.');
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-center">{page.menuLabel}</h1>

      {isAdmin && (
        <div className="card p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-admin">Admin</span>
            <span className="text-xs font-semibold text-[var(--color-ink-800)]">Page settings</span>
            {!page.visible && (
              <span className="badge bg-[var(--color-danger-100)] text-[var(--color-danger-600)]">Hidden</span>
            )}
            <button
              type="button"
              className="btn btn-secondary !py-1 !px-3 !text-xs ml-auto"
              onClick={handleToggleVisible}
            >
              {page.visible ? 'Hide page' : 'Show page'}
            </button>
          </div>

          {!editingName ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-[var(--color-ink-800)]">
                Menu name: <strong>{page.menuLabel}</strong>
              </span>
              <button
                type="button"
                className="btn btn-secondary !py-1 !px-3 !text-xs"
                onClick={() => {
                  setNameDraft(page.menuLabel);
                  setEditingName(true);
                }}
              >
                Edit name
              </button>
              {page.menuLabel !== page.defaultMenuLabel && (
                <button
                  type="button"
                  className="btn btn-ghost !py-1 !px-3 !text-xs"
                  onClick={handleRestoreDefault}
                >
                  Restore default
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <label htmlFor={`${pageId}-menu-name`} className="sr-only">
                Menu name
              </label>
              <input
                id={`${pageId}-menu-name`}
                className="field-input max-w-xs"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
              />
              <button type="button" className="btn btn-secondary !py-1 !px-3 !text-xs" onClick={() => setEditingName(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary !py-1 !px-3 !text-xs" onClick={handleSaveName}>
                Save
              </button>
            </div>
          )}
        </div>
      )}

      <PdfViewer pdfDataUrl={pdfData.pdfDataUrl} fileName={pdfData.fileName} />

      {isAdmin && (
        <PdfUploader
          fileName={pdfData.fileName}
          onUpload={handleUpload}
          onRemove={handleRemove}
        />
      )}
    </div>
  );
}
