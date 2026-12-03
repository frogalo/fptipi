import { marked } from 'marked';
import DOMPurify from 'dompurify';

const MATH_PATTERNS: RegExp[] = [
  /\$\$([\s\S]+?)\$\$/g, // $$ ... $$
  /\\\[([\s\S]+?)\\\]/g, // \[ ... \]
  /\$([^$\n]+?)\$/g, // $ ... $
  /\\\(([\s\S]+?)\\\)/g, // \( ... \)
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Zamienia Markdown (od użytkownika) na BEZPIECZNY HTML, zachowując wzory LaTeX
 * w postaci tekstowej, tak by MathJax mógł je potem wyrenderować.
 *
 * 1. Wzory są podmieniane na placeholdery, by marked ich nie psuł (np. `_` → <em>).
 * 2. Po konwersji wzory wracają jako tekst z encjami HTML (`<` → `&lt;`),
 *    więc nie mogą wstrzyknąć znaczników.
 * 3. Całość przechodzi przez DOMPurify (usuwa <script>, on*=, javascript: itd.).
 */
export function renderMarkdownToSafeHtml(content: string): string {
  if (!content) return '';

  const mathTokens: string[] = [];
  let text = content;
  for (const pattern of MATH_PATTERNS) {
    text = text.replace(pattern, (match) => {
      const placeholder = `%%MATH_${mathTokens.length}%%`;
      mathTokens.push(match);
      return placeholder;
    });
  }

  let html: string;
  try {
    html = marked.parse(text, { breaks: true, gfm: true, async: false });
  } catch {
    html = escapeHtml(text);
  }

  html = html.replace(/%%MATH_(\d+)%%/g, (_, i) => escapeHtml(mathTokens[Number(i)] ?? ''));

  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'iframe'],
    FORBID_ATTR: ['style'],
  });
}

// Linki z treści użytkowników otwierają się w nowej karcie, bez dostępu do window.opener
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.getAttribute('href')) {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer nofollow');
  }
});
