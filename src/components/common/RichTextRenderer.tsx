import { sanitizeRichText, hardenLinks } from '../../utils/sanitize';

interface Props {
  html: string;
  className?: string;
}

export default function RichTextRenderer({ html, className }: Props) {
  const safe = hardenLinks(sanitizeRichText(html));
  return (
    <div
      className={`rich-content ${className ?? ''}`}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
