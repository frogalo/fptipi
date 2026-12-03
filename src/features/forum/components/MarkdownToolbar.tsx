import type { RefObject } from 'react';

interface MarkdownToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
}

const BUTTON =
  'px-2.5 py-1 rounded bg-panel border border-line/60 hover:border-amber hover:text-amber text-txt transition-colors cursor-pointer';

const ACTIONS = [
  { title: 'Pogrubienie', label: <strong>B</strong>, prefix: '**', suffix: '**', placeholder: 'pogrubiony tekst' },
  { title: 'Kursywa', label: <em>I</em>, prefix: '*', suffix: '*', placeholder: 'kursywa', extra: 'italic' },
  { title: 'Kod / Wzór liniowy', label: '</>', prefix: '`', suffix: '`', placeholder: 'kod/wzor' },
  { title: 'Cytat / Wyróżnienie', label: '”', prefix: '> ', suffix: '', placeholder: 'Ważna uwaga lub zasada' },
  { title: 'Lista punktowana', label: '• Lista', prefix: '- ', suffix: '', placeholder: 'element listy' },
  { title: 'Lista numerowana', label: '1. Numeracja', prefix: '1. ', suffix: '', placeholder: 'krok pierwszy' },
];

/** Wstawia znaczniki Markdown wokół zaznaczenia. Czysta funkcja – testowana jednostkowo. */
export function wrapSelection(
  value: string,
  start: number,
  end: number,
  prefix: string,
  suffix: string,
  placeholder: string
) {
  const selected = value.substring(start, end) || placeholder;
  return {
    value: value.substring(0, start) + prefix + selected + suffix + value.substring(end),
    selectionStart: start + prefix.length,
    selectionEnd: start + prefix.length + selected.length,
  };
}

export default function MarkdownToolbar({ textareaRef, value, onChange }: MarkdownToolbarProps) {
  const apply = (prefix: string, suffix: string, placeholder: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const result = wrapSelection(value, textarea.selectionStart, textarea.selectionEnd, prefix, suffix, placeholder);
    onChange(result.value);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  };

  return (
    <div className="flex flex-wrap gap-1.5 p-1.5 bg-ink2 border border-b-0 border-line rounded-t-xl text-sm font-mono">
      {ACTIONS.map((a) => (
        <button
          key={a.title}
          type="button"
          title={a.title}
          aria-label={a.title}
          onClick={() => apply(a.prefix, a.suffix, a.placeholder)}
          className={`${BUTTON} ${a.extra ?? ''}`}
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}
