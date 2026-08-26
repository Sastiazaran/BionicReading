import './styles/theme.css';
import './styles/app.css';
import {
  applyBionic,
  approximateBoldRatioPercent,
  countWords,
} from './lib/bionic';
import {
  ALLOWED_EXT,
  MAX_FILE_BYTES,
  extractFileText,
} from './lib/extractors';
import { downloadHtml, downloadTxt } from './lib/export/download';
import {
  addHistoryItem,
  clearHistory,
  historyPreview,
  historyTitle,
  loadHistory,
  type HistoryItem,
  type SourceType,
} from './lib/history';
import {
  LANG_KEY,
  PREFS_KEY,
  THEME_KEY,
  detectLocale,
  dictionaries,
  type Locale,
  type MessageKey,
} from './i18n';

type ThemePref = 'system' | 'light' | 'dark';
type FileTab = Exclude<SourceType, 'text'>;

interface Prefs {
  bold: number;
  fontSize: number;
  lineHeight: number;
}

const files: Record<FileTab, File | null> = {
  pdf: null,
  docx: null,
  txt: null,
  md: null,
};

let rawText = '';
let sourceType: SourceType = 'pdf';
let sourceTitle = '';
let locale: Locale = detectLocale();
let theme: ThemePref = 'system';
let prefs: Prefs = { bold: 40, fontSize: 18, lineHeight: 1.9 };

function t(key: MessageKey): string {
  return dictionaries[locale][key];
}

function applyI18n(): void {
  document.documentElement.lang = locale;
  document.title = t('brand');
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n as MessageKey;
    if (key in dictionaries.es) el.textContent = t(key);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder as MessageKey;
    if (el instanceof HTMLTextAreaElement) el.placeholder = t(key);
  });
  document.getElementById('lang-es')?.setAttribute('aria-pressed', String(locale === 'es'));
  document.getElementById('lang-en')?.setAttribute('aria-pressed', String(locale === 'en'));
  renderHistory();
  if (rawText) renderResult();
}

function persistLang(): void {
  localStorage.setItem(LANG_KEY, locale);
}

function persistTheme(): void {
  localStorage.setItem(THEME_KEY, theme);
}

function persistPrefs(): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

function applyTheme(): void {
  const html = document.documentElement;
  if (theme === 'system') html.removeAttribute('data-theme');
  else html.setAttribute('data-theme', theme);
  document.querySelectorAll<HTMLButtonElement>('[data-theme-set]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeSet === theme));
  });
}

function loadPrefs(): void {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
      theme = savedTheme;
    }
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Prefs>;
      prefs = {
        bold: parsed.bold ?? 40,
        fontSize: parsed.fontSize ?? 18,
        lineHeight: parsed.lineHeight ?? 1.9,
      };
    }
  } catch {
    /* ignore */
  }
}

function switchTab(tab: SourceType): void {
  sourceType = tab;
  document.querySelectorAll('.tab').forEach((btn) => {
    const active = btn.getAttribute('data-tab') === tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.panel').forEach((panel) => {
    const id = panel.id.replace('panel-', '');
    const active = id === tab;
    panel.classList.toggle('active', active);
    panel.toggleAttribute('hidden', !active);
  });
}

function showError(type: SourceType, message: string): void {
  const bar = document.getElementById('loading-bar');
  bar?.classList.remove('visible');
  bar?.setAttribute('hidden', '');
  const el = document.getElementById(`err-${type}`);
  if (!el) return;
  el.textContent = message;
  el.classList.add('visible');
}

function clearErrors(): void {
  document.querySelectorAll('.error-msg').forEach((el) => {
    el.classList.remove('visible');
    el.textContent = '';
  });
}

function processFile(file: File, type: FileTab): void {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const allowed = ALLOWED_EXT[type];
  const err = document.getElementById(`err-${type}`);
  err?.classList.remove('visible');

  if (!allowed.includes(ext)) {
    showError(type, `${t('errInvalidFormat')} .${allowed.join(', .')}`);
    return;
  }
  if (file.size > MAX_FILE_BYTES) {
    showError(type, t('errTooLarge'));
    return;
  }

  files[type] = file;
  const name = document.getElementById(`name-${type}`);
  if (name) name.textContent = file.name;
  document.getElementById(`info-${type}`)?.classList.add('visible');
  const btn = document.querySelector<HTMLButtonElement>(`[data-convert="${type}"]`);
  if (btn) btn.disabled = false;
}

function removeFile(type: FileTab): void {
  files[type] = null;
  document.getElementById(`info-${type}`)?.classList.remove('visible');
  const input = document.getElementById(`input-${type}`) as HTMLInputElement | null;
  if (input) input.value = '';
  const btn = document.querySelector<HTMLButtonElement>(`[data-convert="${type}"]`);
  if (btn) btn.disabled = true;
}

function emptyMessage(type: SourceType): string {
  if (type === 'pdf') return t('errEmptyPdf');
  if (type === 'docx') return t('errEmptyDocx');
  if (type === 'txt') return t('errEmptyTxt');
  if (type === 'md') return t('errEmptyMd');
  return t('errNeedPaste');
}

function renderResult(): void {
  const ratio = prefs.bold / 100;
  const html = applyBionic(rawText, ratio);
  const output = document.getElementById('bionic-output');
  const stats = document.getElementById('stats-row');
  const result = document.getElementById('result-area');
  const controls = document.getElementById('controls');
  if (!output || !stats || !result || !controls) return;

  output.innerHTML = html;
  output.style.setProperty('--read-size', `${prefs.fontSize}px`);
  output.style.setProperty('--read-leading', String(prefs.lineHeight));

  const words = countWords(rawText);
  const minutes = Math.max(1, Math.round(words / 238));
  const boldPct = approximateBoldRatioPercent(rawText, ratio);
  const localeTag = locale === 'en' ? 'en' : 'es';
  stats.innerHTML =
    `<span><strong>${words.toLocaleString(localeTag)}</strong> ${t('words')}</span>` +
    `<span>${t('readTime')}<strong>${minutes} ${t('minutes')}</strong></span>` +
    `<span>${t('boldStat')}<strong>${boldPct}%</strong> ${t('ofCore')}</span>`;

  result.hidden = false;
  controls.hidden = false;
}

async function convert(type: SourceType): Promise<void> {
  clearErrors();
  const bar = document.getElementById('loading-bar');
  bar?.classList.add('visible');
  bar?.removeAttribute('hidden');
  document.getElementById('result-area')?.setAttribute('hidden', '');

  try {
    let raw = '';
    let title = historyTitle(type);

    if (type === 'text') {
      raw = (document.getElementById('textarea-text') as HTMLTextAreaElement).value;
      if (!raw.trim()) {
        showError('text', t('errNeedPaste'));
        return;
      }
    } else {
      const file = files[type];
      if (!file) {
        showError(type, t('errNeedFile'));
        return;
      }
      title = file.name;
      raw = await extractFileText(type, file);
    }

    if (!raw.trim()) {
      showError(type, emptyMessage(type));
      return;
    }

    rawText = raw;
    sourceType = type;
    sourceTitle = title;
    addHistoryItem({
      title,
      preview: historyPreview(raw),
      raw,
      sourceType: type,
    });
    renderHistory();
    renderResult();
    document.getElementById('result-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    showError(type, `${t('errGeneric')} ${message}`);
  } finally {
    bar?.classList.remove('visible');
    bar?.setAttribute('hidden', '');
  }
}

function applyFromHistory(item: HistoryItem): void {
  rawText = item.raw;
  sourceType = item.sourceType;
  sourceTitle = item.title;
  renderResult();
  document.getElementById('result-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderHistory(): void {
  const items = loadHistory();
  const list = document.getElementById('history-list');
  const empty = document.getElementById('history-empty');
  const clearBtn = document.getElementById('history-clear');
  if (!list || !empty || !clearBtn) return;

  list.replaceChildren();
  empty.hidden = items.length > 0;
  clearBtn.hidden = items.length === 0;

  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-item';
    const strong = document.createElement('strong');
    strong.textContent = item.title;
    const span = document.createElement('span');
    span.textContent = item.preview;
    btn.append(strong, span);
    btn.addEventListener('click', () => applyFromHistory(item));
    list.append(btn);
  }
}

function resetAll(): void {
  rawText = '';
  (['pdf', 'docx', 'txt', 'md'] as FileTab[]).forEach(removeFile);
  const ta = document.getElementById('textarea-text') as HTMLTextAreaElement;
  ta.value = '';
  const pasteBtn = document.querySelector<HTMLButtonElement>('[data-convert="text"]');
  if (pasteBtn) pasteBtn.disabled = true;
  document.getElementById('result-area')?.setAttribute('hidden', '');
  document.getElementById('controls')?.setAttribute('hidden', '');
  document.getElementById('bionic-output')!.innerHTML = '';
  exitFocus();
  clearErrors();
}

function setFocus(on: boolean): void {
  document.body.classList.toggle('focus-mode', on);
  if (on) {
    document.documentElement.requestFullscreen?.().catch(() => undefined);
  } else if (document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => undefined);
  }
}

function exitFocus(): void {
  setFocus(false);
}

async function copyResult(): Promise<void> {
  const text = document.getElementById('bionic-output')?.innerText ?? '';
  const btn = document.getElementById('btn-copy');
  if (!btn) return;
  await navigator.clipboard.writeText(text);
  const prev = t('copy');
  btn.textContent = t('copied');
  setTimeout(() => {
    btn.textContent = prev;
  }, 1600);
}

function stem(): string {
  return sourceTitle.replace(/\.[^.]+$/, '') || t('brand');
}

async function exportPdf(): Promise<void> {
  const el = document.getElementById('bionic-output');
  const btn = document.getElementById('btn-pdf');
  if (!el || !btn) return;
  const prev = t('exportPdf');
  btn.textContent = t('exportingPdf');
  try {
    const { exportElementToPdf } = await import('./lib/export/pdf');
    await exportElementToPdf(el, `${stem()}-bionic.pdf`);
  } catch {
    window.alert(t('errPdfExport'));
    window.print();
  } finally {
    btn.textContent = prev;
  }
}

function bindUi(): void {
  document.querySelectorAll<HTMLButtonElement>('.tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab as SourceType));
  });

  document.querySelectorAll<HTMLElement>('[data-drop]').forEach((zone) => {
    const type = zone.dataset.drop as FileTab;
    zone.addEventListener('click', () => document.getElementById(`input-${type}`)?.click());
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('drag-over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const file = e.dataTransfer?.files[0];
      if (file) processFile(file, type);
    });
  });

  (['pdf', 'docx', 'txt', 'md'] as FileTab[]).forEach((type) => {
    document.getElementById(`input-${type}`)?.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) processFile(file, type);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeFile(btn.dataset.remove as FileTab);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-convert]').forEach((btn) => {
    btn.addEventListener('click', () => convert(btn.dataset.convert as SourceType));
  });

  document.getElementById('textarea-text')?.addEventListener('input', () => {
    const val = (document.getElementById('textarea-text') as HTMLTextAreaElement).value.trim();
    const btn = document.querySelector<HTMLButtonElement>('[data-convert="text"]');
    if (btn) btn.disabled = val.length < 3;
  });

  document.getElementById('lang-es')?.addEventListener('click', () => {
    locale = 'es';
    persistLang();
    applyI18n();
  });
  document.getElementById('lang-en')?.addEventListener('click', () => {
    locale = 'en';
    persistLang();
    applyI18n();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-theme-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      theme = btn.dataset.themeSet as ThemePref;
      persistTheme();
      applyTheme();
    });
  });

  const bold = document.getElementById('bold-range') as HTMLInputElement;
  const size = document.getElementById('size-range') as HTMLInputElement;
  const lead = document.getElementById('lead-range') as HTMLInputElement;
  bold.value = String(prefs.bold);
  size.value = String(prefs.fontSize);
  lead.value = String(Math.round(prefs.lineHeight * 10));
  document.getElementById('bold-value')!.textContent = `${prefs.bold}%`;
  document.getElementById('size-value')!.textContent = String(prefs.fontSize);
  document.getElementById('lead-value')!.textContent = prefs.lineHeight.toFixed(1);

  bold.addEventListener('input', () => {
    prefs.bold = Number(bold.value);
    document.getElementById('bold-value')!.textContent = `${prefs.bold}%`;
    persistPrefs();
    if (rawText) renderResult();
  });
  size.addEventListener('input', () => {
    prefs.fontSize = Number(size.value);
    document.getElementById('size-value')!.textContent = String(prefs.fontSize);
    persistPrefs();
    if (rawText) renderResult();
  });
  lead.addEventListener('input', () => {
    prefs.lineHeight = Number(lead.value) / 10;
    document.getElementById('lead-value')!.textContent = prefs.lineHeight.toFixed(1);
    persistPrefs();
    if (rawText) renderResult();
  });

  document.getElementById('btn-copy')?.addEventListener('click', () => void copyResult());
  document.getElementById('btn-txt')?.addEventListener('click', () => {
    downloadTxt(`${stem()}-bionic.txt`, document.getElementById('bionic-output')?.innerText ?? '');
  });
  document.getElementById('btn-html')?.addEventListener('click', () => {
    downloadHtml(
      `${stem()}-bionic.html`,
      document.getElementById('bionic-output')?.innerHTML ?? '',
      prefs.fontSize,
      prefs.lineHeight,
    );
  });
  document.getElementById('btn-pdf')?.addEventListener('click', () => void exportPdf());
  document.getElementById('btn-focus')?.addEventListener('click', () => setFocus(true));
  document.getElementById('btn-exit-focus')?.addEventListener('click', exitFocus);
  document.getElementById('btn-new')?.addEventListener('click', resetAll);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') exitFocus();
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) document.body.classList.remove('focus-mode');
  });

  document.getElementById('history-clear')?.addEventListener('click', () => {
    clearHistory();
    renderHistory();
  });
}

loadPrefs();
applyTheme();
bindUi();
applyI18n();
renderHistory();
