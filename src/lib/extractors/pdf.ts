import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

type TextItem = { str?: string; hasEOL?: boolean };

/**
 * Extracts selectable text from a PDF. Scanned (image-only) files yield empty strings.
 */
export async function extractPdfText(file: File): Promise<string> {
  const data = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    for (const item of content.items as TextItem[]) {
      fullText += item.str ?? '';
      fullText += item.hasEOL ? '\n' : ' ';
    }
    fullText += '\n';
  }

  return fullText;
}
