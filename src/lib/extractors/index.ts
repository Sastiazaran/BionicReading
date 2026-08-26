import { extractTxtText } from './txt';
import { extractMarkdownText } from './md';
import type { SourceType } from '../history';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_EXT: Record<Exclude<SourceType, 'text'>, string[]> = {
  pdf: ['pdf'],
  docx: ['docx'],
  txt: ['txt'],
  md: ['md', 'markdown'],
};

export async function extractFileText(type: Exclude<SourceType, 'text'>, file: File): Promise<string> {
  switch (type) {
    case 'pdf': {
      const { extractPdfText } = await import('./pdf');
      return extractPdfText(file);
    }
    case 'docx': {
      const { extractDocxText } = await import('./docx');
      return extractDocxText(file);
    }
    case 'txt':
      return extractTxtText(file);
    case 'md':
      return extractMarkdownText(file);
  }
}
