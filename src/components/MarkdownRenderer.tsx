import { useEffect, useMemo, useRef } from 'react';
import { renderMarkdownToSafeHtml } from '@/lib/markdown';
import { hasLatex, typesetMathJax } from '@/utils/mathjax';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Renderuje Markdown z obsługą wzorów LaTeX ($...$, $$...$$, \(...\), \[...\]).
 * HTML jest sanityzowany (DOMPurify) – bezpieczny dla treści od użytkowników.
 */
export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const html = useMemo(() => renderMarkdownToSafeHtml(content), [content]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !hasLatex(content)) return;
    const timer = setTimeout(() => typesetMathJax(el), 40);
    return () => clearTimeout(timer);
  }, [html, content]);

  return (
    <div
      ref={containerRef}
      className={`prose-forum text-txt/90 text-base leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
