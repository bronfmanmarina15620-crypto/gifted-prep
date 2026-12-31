export type Lang = 'he' | 'ar' | 'ru' | 'en' | 'fr'

export interface LangMeta {
  code: Lang
  name: string
  dir: 'rtl' | 'ltr'
  locale: string
}

export const LANG_LIST: readonly LangMeta[] = [
  { code: 'he', name: 'עברית', dir: 'rtl', locale: 'he-IL' },
  { code: 'ar', name: 'العربية', dir: 'rtl', locale: 'ar-IL' },
  { code: 'ru', name: 'Русский', dir: 'ltr', locale: 'ru-RU' },
  { code: 'en', name: 'English', dir: 'ltr', locale: 'en-US' },
  { code: 'fr', name: 'Français', dir: 'ltr', locale: 'fr-FR' },
]

const LANG_MAP: Record<Lang, LangMeta> = {
  he: LANG_LIST[0],
  ar: LANG_LIST[1],
  ru: LANG_LIST[2],
  en: LANG_LIST[3],
  fr: LANG_LIST[4],
}

const LANG_KEY = 'gifted-prep-lang'

export function isValidLang(v: string | null | undefined): v is Lang {
  return v === 'he' || v === 'ar' || v === 'ru' || v === 'en' || v === 'fr'
}

let current: Lang = 'he'

export function getLang(): Lang {
  return current
}

export function getLangMeta(lang: Lang = current): LangMeta {
  return LANG_MAP[lang]
}

export function isRtl(lang: Lang = current): boolean {
  return LANG_MAP[lang].dir === 'rtl'
}

export function currentDir(): 'rtl' | 'ltr' {
  return LANG_MAP[current].dir
}

export function backArrow(): string {
  return isRtl() ? '→' : '←'
}

export function prevArrow(): string {
  return isRtl() ? '→' : '←'
}

export function nextArrow(): string {
  return isRtl() ? '←' : '→'
}

export function seqArrow(): string {
  return isRtl() ? '←' : '→'
}

function applyDocumentAttrs(lang: Lang): void {
  const meta = LANG_MAP[lang]
  document.documentElement.lang = meta.code
  document.documentElement.dir = meta.dir
}

export function initLang(): Lang {
  try {
    const urlLang = new URLSearchParams(location.search).get('lang')?.toLowerCase()
    if (isValidLang(urlLang)) {
      current = urlLang
      try { localStorage.setItem(LANG_KEY, current) } catch { /* ignore */ }
      applyDocumentAttrs(current)
      return current
    }
  } catch { /* ignore */ }

  try {
    const saved = localStorage.getItem(LANG_KEY)?.toLowerCase()
    if (isValidLang(saved)) {
      current = saved
      applyDocumentAttrs(current)
      return current
    }
  } catch { /* ignore */ }

  current = 'he'
  applyDocumentAttrs(current)
  return current
}

export function setLang(lang: Lang): void {
  current = lang
  try { localStorage.setItem(LANG_KEY, lang) } catch { /* ignore */ }
  applyDocumentAttrs(lang)
  try {
    const url = new URL(location.href)
    if (lang === 'he') url.searchParams.delete('lang')
    else url.searchParams.set('lang', lang)
    const next = url.pathname + (url.search ? url.search : '') + url.hash
    if (next !== location.pathname + location.search + location.hash) {
      history.replaceState(null, '', next)
    }
  } catch { /* restricted history: ignore */ }
}
