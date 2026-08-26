import { describe, expect, it } from 'vitest';
import { markdownToPlainText } from './md';

describe('markdownToPlainText', () => {
  it('strips YAML front matter', () => {
    const md = '---\ntitle: x\n---\nHola mundo';
    expect(markdownToPlainText(md)).toBe('Hola mundo');
  });

  it('strips heading markers and emphasis', () => {
    expect(markdownToPlainText('# Título\n**bold** y _it_')).toBe('Título\nbold y it');
  });

  it('turns links into their labels', () => {
    expect(markdownToPlainText('Lee [esto](https://example.com)')).toBe('Lee esto');
  });
});
