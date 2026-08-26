import mammoth from 'mammoth';

/**
 * Extracts raw text from a modern Word (.docx) file.
 */
export async function extractDocxText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}
