/**
 * Triggers a browser download of a UTF-8 text blob.
 */
export function downloadTextFile(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadTxt(filename: string, plain: string): void {
  downloadTextFile(filename, plain, 'text/plain;charset=utf-8');
}

/**
 * Self-contained HTML document with bionic markup and reading styles.
 */
export function bionicHtmlDocument(title: string, bionicHtml: string, fontSize: number, lineHeight: number): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    body { font-family: Georgia, 'Times New Roman', serif; max-width: 42rem; margin: 2rem auto; padding: 0 1.25rem; color: #1a1a1a; background: #f4f6f3; }
    .bionic { font-size: ${fontSize}px; line-height: ${lineHeight}; white-space: pre-wrap; }
    b { font-weight: 700; }
  </style>
</head>
<body>
  <article class="bionic">${bionicHtml}</article>
</body>
</html>`;
}

export function downloadHtml(
  filename: string,
  bionicHtml: string,
  fontSize: number,
  lineHeight: number,
): void {
  const doc = bionicHtmlDocument(filename.replace(/\.html$/i, ''), bionicHtml, fontSize, lineHeight);
  downloadTextFile(filename, doc, 'text/html;charset=utf-8');
}
