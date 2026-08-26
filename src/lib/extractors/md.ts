/**
 * Turns Markdown into readable plain text for bionic conversion.
 * Strips YAML front matter, headings markers, emphasis, links, and list prefixes.
 * Does not interpret HTML — leftover tags are left as characters and escaped later.
 */
export function markdownToPlainText(markdown: string): string {
  let text = markdown.replace(/^\uFEFF/, '');

  if (text.startsWith('---')) {
    const end = text.indexOf('\n---', 3);
    if (end !== -1) {
      const after = text.slice(end + 4);
      text = after.replace(/^\r?\n/, '');
    }
  }

  text = text.replace(/```[\s\S]*?```/g, (block) =>
    block.replace(/^```[^\n]*\n?/, '').replace(/```$/, ''),
  );
  text = text.replace(/^#{1,6}\s+/gm, '');
  text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  text = text.replace(/(\*\*|__)(.*?)\1/g, '$2');
  text = text.replace(/(\*|_)(.*?)\1/g, '$2');
  text = text.replace(/`([^`]+)`/g, '$1');
  text = text.replace(/^>\s?/gm, '');
  text = text.replace(/^[-*+]\s+/gm, '');
  text = text.replace(/^\d+\.\s+/gm, '');
  text = text.replace(/^\|(.+)\|$/gm, (_, row: string) =>
    row
      .split('|')
      .map((cell) => cell.trim())
      .filter((cell) => !/^[-:]+$/.test(cell))
      .join(' '),
  );

  return text.replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Reads a Markdown file and returns plain text suitable for bionic reading.
 */
export async function extractMarkdownText(file: File): Promise<string> {
  const raw = await file.text();
  return markdownToPlainText(raw);
}
