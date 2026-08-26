import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Renders a DOM node to a multi-page A4 PDF and downloads it.
 * On failure, callers should fall back to `window.print()`.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  filename: string,
  onProgress?: (phase: 'capture' | 'write') => void,
): Promise<void> {
  onProgress?.('capture');
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: getComputedStyle(element).backgroundColor || '#f4f6f3',
    logging: false,
  });

  onProgress?.('write');
  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let remaining = imgHeight;
  let y = 0;

  pdf.addImage(imgData, 'JPEG', 0, y, imgWidth, imgHeight);
  remaining -= pageHeight;

  while (remaining > 0) {
    y -= pageHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, y, imgWidth, imgHeight);
    remaining -= pageHeight;
  }

  pdf.save(filename);
}
