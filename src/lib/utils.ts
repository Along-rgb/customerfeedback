import DOMPurify from 'isomorphic-dompurify';

export function sanitizeRichText(html: string | null | undefined): string {
  if (!html) return '';

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'blockquote',
      'pre', 'code', 'sup', 'sub', 'u', 's', 'del', 'ins',
    ],
    ALLOWED_ATTR: ['href', 'target', 'class', 'title', 'id'],
    FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick', 'onmouseover'],
  });
}

export function decodeHtmlEntities(text: string): string {
  let prev = '';
  let result = text;
  while (result !== prev) {
    prev = result;
    result = result
      .replace(/\u00A0/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }
  return result;
}

export function stripHtml(html: string): string {
  if (!html) return '';
  let text: string;
  if (typeof window === 'undefined') {
    text = html.replace(/<[^>]*>/g, '');
  } else {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    text = doc.body.textContent || '';
  }
  return decodeHtmlEntities(text);
}

export function truncateText(text: string, maxLength = 40): string {
  if (!text) return '';
  const plain = stripHtml(text);
  if (plain.length <= maxLength) return plain;
  return plain.slice(0, maxLength) + '...';
}

export function formatDateDMY(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  return `${day}/${month}/${year}`;
}