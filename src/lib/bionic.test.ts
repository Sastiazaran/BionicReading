import { describe, expect, it } from 'vitest';
import {
  applyBionic,
  approximateBoldRatioPercent,
  boldLength,
  countWords,
  escapeHtml,
} from './bionic';

describe('escapeHtml', () => {
  it('escapes tags so pasted markup cannot run as HTML', () => {
    expect(escapeHtml('<script>x</script>')).toBe('&lt;script&gt;x&lt;/script&gt;');
  });
});

describe('boldLength', () => {
  it('keeps at least one letter on short words', () => {
    expect(boldLength('ab', 0.4)).toBe(1);
  });

  it('rounds 40% of longer words', () => {
    expect(boldLength('lectura', 0.4)).toBe(3);
  });
});

describe('applyBionic', () => {
  it('wraps the leading slice of each word in b tags', () => {
    const html = applyBionic('Hola', 0.4);
    expect(html).toBe('<b>Ho</b>la');
  });

  it('keeps punctuation outside the core', () => {
    const html = applyBionic('mundo.', 0.4);
    expect(html).toBe('<b>mu</b>ndo.');
  });

  it('escapes HTML in the source text', () => {
    const html = applyBionic('<b>x</b>', 0.4);
    expect(html).not.toContain('<b>x</b>');
    expect(html).toContain('&lt;');
  });
});

describe('countWords', () => {
  it('counts whitespace-separated tokens', () => {
    expect(countWords('uno dos  tres')).toBe(3);
  });
});

describe('approximateBoldRatioPercent', () => {
  it('returns 0 for empty text', () => {
    expect(approximateBoldRatioPercent('')).toBe(0);
  });
});
