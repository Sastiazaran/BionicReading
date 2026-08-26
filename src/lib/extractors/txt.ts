/**
 * Reads a UTF-8 text file as-is.
 */
export async function extractTxtText(file: File): Promise<string> {
  return file.text();
}
