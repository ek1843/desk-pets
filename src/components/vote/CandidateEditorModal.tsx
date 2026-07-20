import { useState } from 'react';
import type { Candidate } from '../../types';
import Modal from '../common/Modal';
import ImageUploader from '../common/ImageUploader';

interface Props {
  candidate: Candidate;
  onSave: (updated: Candidate) => Promise<void>;
  onClose: () => void;
}

export default function CandidateEditorModal({ candidate, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Candidate>({ ...candidate });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!draft.name.trim()) {
      setError('Candidate name is required.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave({ ...draft, name: draft.name.trim() });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={`Edit candidate #${candidate.displayOrder}`} onClose={onClose} maxWidthClassName="max-w-xl">
      <div className="space-y-4">
        <div>
          <label htmlFor="candidate-order" className="field-label">
            Display order
          </label>
          <input
            id="candidate-order"
            type="number"
            min={1}
            className="field-input w-28"
            value={draft.displayOrder}
            onChange={(e) =>
              setDraft((d) => ({ ...d, displayOrder: Math.max(1, Number(e.target.value) || 1) }))
            }
          />
          <p className="field-hint">Determines left-to-right / top-to-bottom order on the Vote page.</p>
        </div>

        <div>
          <label htmlFor="candidate-name" className="field-label">
            Candidate name
          </label>
          <input
            id="candidate-name"
            className="field-input"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="candidate-description" className="field-label">
            Description
          </label>
          <textarea
            id="candidate-description"
            className="field-input"
            rows={3}
            value={draft.description}
            onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
          />
        </div>

        <div>
          <p className="field-label mb-2">Candidate image</p>
          <ImageUploader
            label="candidate image"
            altFieldId="candidate-image-alt"
            src={draft.imageSrc}
            alt={draft.imageAlt}
            onChange={(src, alt) => setDraft((d) => ({ ...d, imageSrc: src, imageAlt: alt }))}
            onAltChange={(alt) => setDraft((d) => ({ ...d, imageAlt: alt }))}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save candidate'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
