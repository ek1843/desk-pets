import { useRef, useState } from 'react';
import { fileToDataUrl } from '../../utils/ids';
import { isImageFile, isWithinUploadSizeLimit, MAX_UPLOAD_MB } from '../../utils/validation';

interface Props {
  src: string | null;
  alt: string;
  onChange: (src: string, alt: string) => void;
  onAltChange: (alt: string) => void;
  label: string;
  altFieldId: string;
}

export default function ImageUploader({ src, alt, onChange, onAltChange, label, altFieldId }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!isImageFile(file)) {
      setError('Please choose an image file (PNG, JPG, GIF, SVG, or WebP).');
      return;
    }
    if (!isWithinUploadSizeLimit(file)) {
      setError(`Images must be ${MAX_UPLOAD_MB}MB or smaller.`);
      return;
    }
    setError(null);
    const dataUrl = await fileToDataUrl(file);
    onChange(dataUrl, alt);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-4 flex-wrap">
        <div className="w-40 h-40 rounded-xl overflow-hidden border border-[var(--color-sky-200)] bg-[var(--color-cloud-50)] flex items-center justify-center shrink-0">
          {src ? (
            <img src={src} alt={alt || ''} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs text-[var(--color-ink-700)] px-2 text-center">
              No image uploaded
            </span>
          )}
        </div>
        <div className="flex-1 min-w-48">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            id={`${altFieldId}-file`}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <label htmlFor={`${altFieldId}-file`} className="btn btn-secondary cursor-pointer">
            {src ? `Replace ${label}` : `Upload ${label}`}
          </label>
          {error && <p className="field-error">{error}</p>}
          <div className="mt-3">
            <label htmlFor={altFieldId} className="field-label">
              Alternative text
            </label>
            <input
              id={altFieldId}
              type="text"
              className="field-input"
              value={alt}
              placeholder="Describe the image for screen readers"
              onChange={(e) => onAltChange(e.target.value)}
            />
            <p className="field-hint">Describe what's in the image — this is read aloud by screen readers.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
