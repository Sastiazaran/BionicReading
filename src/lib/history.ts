export type SourceType = 'pdf' | 'docx' | 'txt' | 'md' | 'text';

export interface HistoryItem {
  id: string;
  title: string;
  preview: string;
  raw: string;
  createdAt: number;
  sourceType: SourceType;
}

export const HISTORY_KEY = 'bionic-history';
export const HISTORY_LIMIT = 10;

function canUseStorage(): boolean {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

/**
 * Loads recent conversions. Returns [] if storage is unavailable or corrupt.
 */
export function loadHistory(): HistoryItem[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

function persist(items: HistoryItem[]): void {
  if (!canUseStorage()) return;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)));
}

/**
 * Prepends a conversion. Oldest entries beyond {@link HISTORY_LIMIT} are dropped.
 */
export function addHistoryItem(item: Omit<HistoryItem, 'id' | 'createdAt'>): HistoryItem[] {
  const next: HistoryItem = {
    ...item,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
  };
  const items = [next, ...loadHistory().filter((h) => h.raw !== item.raw)].slice(0, HISTORY_LIMIT);
  persist(items);
  return items;
}

/**
 * Removes every stored conversion.
 */
export function clearHistory(): void {
  if (!canUseStorage()) return;
  localStorage.removeItem(HISTORY_KEY);
}

export function historyTitle(sourceType: SourceType, fileName?: string): string {
  if (fileName) return fileName;
  return sourceType === 'text' ? 'paste' : sourceType;
}

export function historyPreview(raw: string): string {
  const flat = raw.replace(/\s+/g, ' ').trim();
  return flat.length > 80 ? `${flat.slice(0, 80)}…` : flat;
}
