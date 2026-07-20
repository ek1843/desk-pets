import DOMPurify from 'dompurify';

/**
 * Sanitizes admin-authored rich text before it is ever rendered with
 * dangerouslySetInnerHTML. Only a small allow-list of formatting tags is
 * permitted — this is the single choke point all rich text passes through.
 */
export function sanitizeRichText(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p', 'br', 'b', 'strong', 'i', 'em', 'u',
      'ul', 'ol', 'li', 'a', 'span',
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
  });
}

/** Ensures any anchor produced by the editor opens safely in a new tab. */
export function hardenLinks(html: string): string {
  const container = document.createElement('div');
  container.innerHTML = html;
  container.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (/^javascript:/i.test(href.trim())) {
      a.removeAttribute('href');
    } else {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  });
  return container.innerHTML;
}
