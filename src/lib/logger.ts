import LeafLogger, { type Logger } from 'leaf-logger';

/**
 * Minimal browser-safe guards for Node globals read by leaf-logger's default parameters
 * (`process.env`, `process.stdout?.isTTY`) and `Buffer.isBuffer` during serialization.
 */
function ensureBrowserGlobals(): void {
  const g = globalThis as Record<string, unknown>;
  if (typeof g.process === 'undefined') {
    g.process = { env: {}, stdout: { isTTY: false } };
  }
  if (typeof g.Buffer === 'undefined') {
    g.Buffer = { isBuffer: () => false };
  }
}

ensureBrowserGlobals();

const isTestEnv =
  typeof import.meta !== 'undefined' &&
  (import.meta.env?.MODE === 'test' || Boolean(import.meta.env?.VITEST));

const isDevEnv = typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV);

export const appLogger: Logger = LeafLogger({
  prefix: 'FPTiTI',
  level: isTestEnv ? 'silent' : isDevEnv ? 'debug' : 'warn',
  colors: false,
  timestamp: 'time',
  useStderr: true,
  redact: ['password', 'token', 'apikey', 'authorization'],
});

export const mathjaxLogger = appLogger.child('MathJax');
export const examLogger = appLogger.child('Egzaminy');
export const projektLogger = appLogger.child('Projekt');
export const shaderLogger = appLogger.child('Shader');
