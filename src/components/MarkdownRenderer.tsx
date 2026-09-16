import React, { useMemo, useEffect, useRef } from 'react';
import { marked } from 'marked';
import { typesetMathJax, hasLatex } from '@/utils/mathjax';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Przetwarza Markdown z zachowaniem znaczników LaTeX ($...$ oraz $$...$$)
 * i uruchamia mechanizm MathJax do wyrenderowania wzorów matematycznych.
 */
export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const html = useMemo(() => {
    if (!content) return '';

    try {
      const mathTokens: string[] = [];

      // 1. Zabezpiecz wzory blokowe: $$ ... $$ oraz \[ ... \]
      let protectedContent = content.replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => {
        const placeholder = `%%MATH_BLOCK_${mathTokens.length}%%`;
        mathTokens.push(`$$${math}$$`);
        return placeholder;
      });

      protectedContent = protectedContent.replace(/\\\[([\s\S]+?)\\\]/g, (_, math) => {
        const placeholder = `%%MATH_BLOCK_${mathTokens.length}%%`;
        mathTokens.push(`\\[${math}\\]`);
        return placeholder;
      });

      // 2. Zabezpiecz wzory liniowe: $ ... $ oraz \( ... \)
      // Ignorujemy puste $ i pojedyncze znaki waluty
      protectedContent = protectedContent.replace(/\$([^\$\n]+?)\$/g, (_, math) => {
        const placeholder = `%%MATH_INLINE_${mathTokens.length}%%`;
        mathTokens.push(`$${math}$`);
        return placeholder;
      });

      protectedContent = protectedContent.replace(/\\\(([\s\S]+?)\\\)/g, (_, math) => {
        const placeholder = `%%MATH_INLINE_${mathTokens.length}%%`;
        mathTokens.push(`\\(${math}\\)`);
        return placeholder;
      });

      // 3. Konwersja Markdown na HTML (bez psucia wnętrza formuł)
      let parsed = marked.parse(protectedContent, {
        breaks: true,
        gfm: true,
      }) as string;

      // 4. Przywrócenie wzorów matematycznych w oryginalnej postaci
      mathTokens.forEach((token, index) => {
        const blockPlaceholder = `%%MATH_BLOCK_${index}%%`;
        const inlinePlaceholder = `%%MATH_INLINE_${index}%%`;
        parsed = parsed.split(blockPlaceholder).join(token);
        parsed = parsed.split(inlinePlaceholder).join(token);
      });

      return parsed;
    } catch {
      return content;
    }
  }, [content]);

  // Typeset MathJax za każdym razem, gdy HTML lub treść ulegną zmianie
  useEffect(() => {
    if (!containerRef.current) return;

    if (hasLatex(content) || content.includes('$')) {
      const el = containerRef.current;
      const timer = setTimeout(() => {
        typesetMathJax(el);
      }, 40);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [html, content]);

  return (
    <div
      ref={containerRef}
      className={`prose-forum text-txt/90 text-sm leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
