export const VOTER_FIELD_MAX_LENGTH = 100;

/** Trims a value and returns null if it ends up empty/whitespace-only. */
export function normalizeRequiredText(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function validateVoterField(
  label: string,
  raw: string,
): string | undefined {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return `${label} is required.`;
  }
  if (raw.length > VOTER_FIELD_MAX_LENGTH) {
    return `${label} must be ${VOTER_FIELD_MAX_LENGTH} characters or fewer.`;
  }
  return undefined;
}

export function isPdfFile(file: File): boolean {
  return (
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf')
  );
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8MB — generous for a localStorage-backed prototype

export function isWithinUploadSizeLimit(file: File): boolean {
  return file.size <= MAX_UPLOAD_BYTES;
}

export const MAX_UPLOAD_MB = MAX_UPLOAD_BYTES / (1024 * 1024);
