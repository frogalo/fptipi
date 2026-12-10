import { describe, expect, it } from 'vitest';
import { appLogger, examLogger, mathjaxLogger, projektLogger, shaderLogger } from './logger';

describe('app leaf-logger setup', () => {
  it('creates root and scoped child loggers with redaction and browser-safe defaults', () => {
    const cfg = appLogger.getConfig();
    expect(cfg.prefix).toBe('FPTiTI');
    expect(cfg.colors).toBe(false);
    expect(cfg.useStderr).toBe(true);
    expect(cfg.redact).toEqual(expect.arrayContaining(['password', 'token', 'apikey']));

    expect(mathjaxLogger.getConfig().prefix).toBe('FPTiTI:MathJax');
    expect(examLogger.getConfig().prefix).toBe('FPTiTI:Egzaminy');
    expect(projektLogger.getConfig().prefix).toBe('FPTiTI:Projekt');
    expect(shaderLogger.getConfig().prefix).toBe('FPTiTI:Shader');
  });

  it('logs safely without throwing on Error objects or nested payloads', () => {
    expect(() => {
      mathjaxLogger.warn('Test MathJax warning', new Error('sample'));
      examLogger.error('Test exam load error', { year: 2026, token: 'secret' });
      projektLogger.success('Generated xlsx', { lengthKm: 111 });
      shaderLogger.debug('WebGL fallback');
    }).not.toThrow();
  });
});
