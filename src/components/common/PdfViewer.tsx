import EmptyState from './EmptyState';

interface Props {
  pdfDataUrl: string | null;
  fileName: string | null;
}

export default function PdfViewer({ pdfDataUrl, fileName }: Props) {
  if (!pdfDataUrl) {
    return (
      <EmptyState
        title="No document uploaded yet"
        description="Once an administrator uploads a PDF, it will appear here."
      />
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="aspect-[4/5] sm:aspect-[8/9] w-full bg-[var(--color-cloud-50)]">
        <object
          data={pdfDataUrl}
          type="application/pdf"
          className="w-full h-full"
          aria-label={fileName ?? 'Embedded PDF document'}
        >
          <div className="p-6 text-center text-sm text-[var(--color-ink-800)]">
            <p className="mb-3">
              Your browser can't display this PDF inline.
            </p>
            <a href={pdfDataUrl} download={fileName ?? 'document.pdf'} className="btn btn-primary">
              Download PDF
            </a>
          </div>
        </object>
      </div>
      <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--color-sky-100)] bg-white text-sm">
        <span className="text-[var(--color-ink-800)] truncate">{fileName ?? 'document.pdf'}</span>
        <a
          href={pdfDataUrl}
          download={fileName ?? 'document.pdf'}
          className="font-semibold text-[var(--color-primary-600)] hover:underline shrink-0 ml-3"
        >
          Open / download
        </a>
      </div>
    </div>
  );
}
