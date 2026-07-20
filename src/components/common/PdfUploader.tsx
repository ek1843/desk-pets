import { useState } from 'react';
import { fileToDataUrl } from '../../utils/ids';
import { isPdfFile, isWithinUploadSizeLimit, MAX_UPLOAD_MB } from '../../utils/validation';
import { nowIso } from '../../utils/dateTime';

interface Props {
  fileName: string | null;
  onUpload: (dataUrl: string, fileName: string, uploadedAt: string) => void;
  onRemove: () => void;
}

export default function PdfUploader({ fileName, onUpload, onRemove }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!isPdfFile(file)) {
      setError('Please choose a PDF file.');
      return;
    }
    if (!isWithinUploadSizeLimit(file)) {
      setError(`PDF files must be ${MAX_UPLOAD_MB}MB or smaller.`);
      return;
    }
    setError(null);
    const dataUrl = await fileToDataUrl(file);
    onUpload(dataUrl, file.name, nowIso());
  }

  return (
    <div className="card p-4 space-y-3">
      <p className="field-label mb-0">Document file</p>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          id="pdf-upload-input"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <label htmlFor="pdf-upload-input" className="btn btn-secondary cursor-pointer">
          {fileName ? 'Replace PDF' : 'Upload PDF'}
        </label>
        {fileName && !confirmingRemove && (
          <button type="button" className="btn btn-danger" onClick={() => setConfirmingRemove(true)}>
            Remove PDF
          </button>
        )}
        {confirmingRemove && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-[var(--color-ink-800)]">Remove this PDF?</span>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                onRemove();
                setConfirmingRemove(false);
              }}
            >
              Yes, remove
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmingRemove(false)}>
              Cancel
            </button>
          </div>
        )}
        {fileName && <span className="text-sm text-[var(--color-ink-700)] truncate max-w-[220px]">{fileName}</span>}
      </div>
      {error && <p className="field-error">{error}</p>}
      <p className="field-hint">Accepted format: PDF. Max size {MAX_UPLOAD_MB}MB.</p>
    </div>
  );
}
