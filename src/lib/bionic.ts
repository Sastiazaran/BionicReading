const CORE_STRIP = /[^a-zA-ZÀ-ÿ0-9]/;

/**
 * Escapes HTML so bionic markup can be injected via innerHTML safely.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Bold length for a word core. Ratio is 0–1 of the letters to bold.
 */
export function boldLength(word: string, ratio: number): number {
  if (word.length <= 1) return word.length;
  return Math.max(1, Math.round(word.length * ratio));
}

/**
 * Wraps the leading slice of a word in `<b>`.
 */
export function bionicWord(word: string, ratio = 0.4): string {
  const safe = escapeHtml(word);
  if (safe.length <= 1) return `<b>${safe}</b>`;
  const n = boldLength(word, ratio);
  return `<b>${escapeHtml(word.slice(0, n))}</b>${escapeHtml(word.slice(n))}`;
}

function splitAffixes(token: string): { pre: string; core: string; post: string } {
  const preMatch = token.match(/^[^a-zA-ZÀ-ÿ0-9]*/) ?? [''];
  const postMatch = token.match(/[^a-zA-ZÀ-ÿ0-9]*$/) ?? [''];
  const pre = preMatch[0];
  const post = postMatch[0];
  const core = token.slice(pre.length, token.length - post.length);
  return { pre, core, post };
}

/**
 * Converts plain text to bionic HTML. Non-letter affixes stay outside the bold span.
 * @param text Raw document text
 * @param ratio Fraction of each word core to bold (typically 0.2–0.6)
 */
export function applyBionic(text: string, ratio = 0.4): string {
  const clamped = Math.min(0.9, Math.max(0.1, ratio));
  return text.replace(/\S+/g, (token) => {
    const { pre, core, post } = splitAffixes(token);
    if (!core) return escapeHtml(token);
    return escapeHtml(pre) + bionicWord(core, clamped) + escapeHtml(post);
  });
}

/**
 * Counts whitespace-separated tokens.
 */
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Average share of each word core that would be bolded at the given ratio.
 */
export function approximateBoldRatioPercent(text: string, ratio = 0.4): number {
  const words = text.trim().match(/\S+/g);
  if (!words?.length) return 0;
  let sum = 0;
  let n = 0;
  for (const token of words) {
    const { core } = splitAffixes(token);
    if (!core.length) continue;
    n += 1;
    sum += boldLength(core, ratio) / core.length;
  }
  if (!n) return 0;
  return Math.round((sum / n) * 100);
}

export { CORE_STRIP };
