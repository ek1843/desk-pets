import { useState } from 'react';
import type { Candidate } from '../../types';
import Modal from '../common/Modal';
import { validateVoterField, VOTER_FIELD_MAX_LENGTH } from '../../utils/validation';

interface Props {
  candidate: Candidate;
  onSubmit: (voterName: string, voterLocation: string) => Promise<void>;
  onClose: () => void;
}

export default function VoteModal({ candidate, onSubmit, onClose }: Props) {
  const [step, setStep] = useState<'form' | 'confirmed'>('form');
  const [voterName, setVoterName] = useState('');
  const [voterLocation, setVoterLocation] = useState('');
  const [errors, setErrors] = useState<{ voterName?: string; voterLocation?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nameError = validateVoterField('Voter name', voterName);
    const locationError = validateVoterField('Voter location', voterLocation);
    if (nameError || locationError) {
      setErrors({ voterName: nameError, voterLocation: locationError });
      return;
    }
    setErrors({});
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(voterName.trim(), voterLocation.trim());
      setStep('confirmed');
    } catch {
      setSubmitError('Something went wrong recording your vote. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (step === 'confirmed') {
    return (
      <Modal title="Vote recorded" onClose={onClose}>
        <div className="text-center py-2">
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-full bg-[var(--color-success-100)] text-[var(--color-success-600)] flex items-center justify-center text-2xl mx-auto mb-3"
          >
            ✓
          </div>
          <p className="font-semibold text-[var(--color-ink-900)]">
            Thanks! Your vote for {candidate.name} has been recorded.
          </p>
          <p className="text-sm text-[var(--color-ink-700)] mt-2">
            You can see live results below.
          </p>
          <button type="button" className="btn btn-primary mt-5" onClick={onClose}>
            View results
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={`Vote for ${candidate.name}`} onClose={onClose}>
      <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-[var(--color-cloud-50)]">
        {candidate.imageSrc && (
          <img
            src={candidate.imageSrc}
            alt=""
            aria-hidden="true"
            className="w-14 h-14 rounded-lg object-cover shrink-0"
          />
        )}
        <div>
          <p className="font-display font-bold">{candidate.name}</p>
          <p className="text-xs text-[var(--color-ink-700)]">Candidate #{candidate.displayOrder}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <label htmlFor="voter-name" className="field-label">
            Voter name
          </label>
          <input
            id="voter-name"
            className="field-input"
            value={voterName}
            maxLength={VOTER_FIELD_MAX_LENGTH}
            onChange={(e) => setVoterName(e.target.value)}
            aria-invalid={Boolean(errors.voterName)}
            aria-describedby={errors.voterName ? 'voter-name-error' : undefined}
            required
          />
          {errors.voterName && (
            <p id="voter-name-error" className="field-error" role="alert">
              {errors.voterName}
            </p>
          )}
        </div>

        <div className="mb-2">
          <label htmlFor="voter-location" className="field-label">
            Voter location
          </label>
          <input
            id="voter-location"
            className="field-input"
            value={voterLocation}
            maxLength={VOTER_FIELD_MAX_LENGTH}
            onChange={(e) => setVoterLocation(e.target.value)}
            aria-invalid={Boolean(errors.voterLocation)}
            aria-describedby={errors.voterLocation ? 'voter-location-error' : undefined}
            required
          />
          {errors.voterLocation && (
            <p id="voter-location-error" className="field-error" role="alert">
              {errors.voterLocation}
            </p>
          )}
        </div>

        {submitError && (
          <p className="field-error mb-2" role="alert">
            {submitError}
          </p>
        )}

        <div className="flex justify-end gap-2 mt-5">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit vote'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
