/**
 * Robust, idempotent MathJax v3 queueing utility.
 * - Scopes typesetting to the given element (or `<main id="main">` fallback), never the whole document.
 * - Serializes all `typesetPromise` calls to prevent concurrency races under React StrictMode.
 * - Checks for unrendered TeX text nodes outside `<mjx-container>` so repeat calls are safe no-ops.
 */

import { mathjaxLogger } from '@/lib/logger';

const SKIP_TAGS = new Set(['MJX-CONTAINER', 'SCRIPT', 'STYLE', 'CODE', 'PRE', 'NOSCRIPT', 'TEXTAREA']);

let queue: Promise<void> = Promise.resolve();
const pendingTargets = new WeakMap<HTMLElement, Promise<void>>();

/**
 * Checks if a string contains any LaTeX math delimiters: \( ... \), \[ ... \], or $ ... $
 */
export function hasLatex(text: string): boolean {
  if (!text) return false;
  return text.includes('\\(') || text.includes('\\[') || text.includes('$');
}

/**
 * Returns true if `root` contains at least one text node with unrendered LaTeX
 * outside already-typeset `<mjx-container>` subtrees.
 */
function hasUnrenderedLatex(root: HTMLElement): boolean {
  if (typeof document === 'undefined' || !document.createTreeWalker) {
    return hasLatex(root.textContent || '');
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      let parent = node.parentElement;
      while (parent && parent !== root) {
        if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        parent = parent.parentElement;
      }
      return hasLatex(node.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  return walker.nextNode() !== null;
}

export function typesetMathJax(element?: HTMLElement | null): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve();
  }

  const target = element || document.getElementById('main') || document.body;
  if (!target) return Promise.resolve();

  const existing = pendingTargets.get(target);
  if (existing) return existing;

  const task = new Promise<void>((resolve) => {
    const w = window as any;

    const runWhenReady = () => {
      if (!w.MathJax || !w.MathJax.typesetPromise) {
        return false;
      }

      w.MathJax.startup = w.MathJax.startup || {};
      const startupBase = (w.MathJax.startup.promise || Promise.resolve()).catch(() => {});

      queue = queue
        .catch(() => {})
        .then(() => startupBase)
        .then(() => {
          if (!target.isConnected || !hasUnrenderedLatex(target)) {
            return;
          }
          // Clear stale MathJax document entries only when the target has no rendered math yet
          // (e.g. a freshly mounted page or a <Latex> node whose text was replaced by React).
          if (w.MathJax.typesetClear && !target.querySelector('mjx-container')) {
            try {
              w.MathJax.typesetClear([target]);
            } catch {
              // Ignore clear errors if any
            }
          }
          return w.MathJax.typesetPromise([target]);
        })
        .catch((err: unknown) => {
          mathjaxLogger.warn('typesetPromise warning', err);
        })
        .finally(() => {
          pendingTargets.delete(target);
          resolve();
        });

      w.MathJax.startup.promise = queue;
      return true;
    };

    if (!runWhenReady()) {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (!target.isConnected || attempts > 100) {
          clearInterval(interval);
          pendingTargets.delete(target);
          resolve();
          return;
        }
        if (runWhenReady()) {
          clearInterval(interval);
        }
      }, 50);
    }
  });

  pendingTargets.set(target, task);
  return task;
}
