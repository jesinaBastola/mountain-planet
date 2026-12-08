/**
 * Website languages.
 *
 * - English (`locales/en.ts`) is the source: every key lives there.
 * - Each other language is its own file typed as `Dict`, so TypeScript refuses to build if a key is missing.
 * - Only English ships with the first page; other languages download when chosen.
 * - The choice is saved (localStorage `mpn-lang`) and applied to <html lang dir> before paint by index.html,
 *   so Arabic opens right-to-left immediately.
 * - Switching keeps the current page: the old language stays on screen until the new file has loaded.
 *
 * Long editorial content (tour itineraries, guide articles, place histories, customer stories) is kept in its
 * original language; navigation, headings, buttons, forms, messages and the home page are translated.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import en, { type Dict, type Key } from './locales/en';

export type Lang = 'en' | 'ne' | 'hi' | 'zh' | 'ru' | 'es' | 'fr' | 'ar' | 'ja' | 'ko' | 'de';

/** Order shown in the language menu. `name` is written in the language itself. */
export const LANGUAGES: { code: Lang; name: string; english: string }[] = [
  { code: 'en', name: 'English', english: 'English' },
  { code: 'ne', name: 'नेपाली', english: 'Nepali' },
  { code: 'hi', name: 'हिन्दी', english: 'Hindi' },
  { code: 'zh', name: '中文', english: 'Chinese' },
  { code: 'ru', name: 'Русский', english: 'Russian' },
  { code: 'es', name: 'Español', english: 'Spanish' },
  { code: 'fr', name: 'Français', english: 'French' },
  { code: 'ar', name: 'العربية', english: 'Arabic' },
  { code: 'ja', name: '日本語', english: 'Japanese' },
  { code: 'ko', name: '한국어', english: 'Korean' },
  { code: 'de', name: 'Deutsch', english: 'German' },
];

const loaders: Record<Exclude<Lang, 'en'>, () => Promise<{ default: Dict }>> = {
  ne: () => import('./locales/ne'),
  hi: () => import('./locales/hi'),
  zh: () => import('./locales/zh'),
  ru: () => import('./locales/ru'),
  es: () => import('./locales/es'),
  fr: () => import('./locales/fr'),
  ar: () => import('./locales/ar'),
  ja: () => import('./locales/ja'),
  ko: () => import('./locales/ko'),
  de: () => import('./locales/de'),
};

const KEY = 'mpn-lang';
const isLang = (v: unknown): v is Lang => typeof v === 'string' && LANGUAGES.some((l) => l.code === v);

function initialLang(): Lang {
  // a shared link such as /?lang=fr opens in that language (and remembers it)
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isLang(fromUrl)) {
    try { localStorage.setItem(KEY, fromUrl); } catch { /* storage off */ }
    return fromUrl;
  }
  try {
    const saved = localStorage.getItem(KEY);
    if (isLang(saved)) return saved;
  } catch { /* storage off */ }
  return 'en';
}

export type Vars = Record<string, string | number>;
export type T = (key: Key, vars?: Vars) => string;

function format(s: string, vars?: Vars) {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}

interface I18n {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  t: T;
  setLang: (l: Lang) => void;
  /** Locale-aware number, e.g. 1,450 / १,४५० is avoided: digits stay Western for prices and altitudes. */
  num: (n: number) => string;
  loading: boolean;
}

const Ctx = createContext<I18n>({ lang: 'en', dir: 'ltr', t: (k, v) => format(en[k], v), setLang: () => {}, num: (n) => n.toLocaleString('en'), loading: false });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  // the most recently loaded language file; English is built in
  const [loaded, setLoaded] = useState<{ lang: Lang; dict: Dict } | null>(null);
  const dict = lang === 'en' ? en : loaded?.dict ?? en; // the previous language stays until the new one arrives
  const loading = lang !== 'en' && loaded?.lang !== lang;

  useEffect(() => {
    if (lang === 'en') return;
    let cancelled = false;
    loaders[lang]()
      .then((m) => { if (!cancelled) setLoaded({ lang, dict: m.default }); })
      .catch(() => { /* offline: keep the current text */ });
    return () => { cancelled = true; };
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch { /* storage off: choice lasts for this visit */ }
  }, []);

  const value = useMemo<I18n>(() => ({
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    loading,
    setLang,
    t: (key, vars) => format(dict[key] ?? en[key] ?? key, vars),
    // Western digits everywhere keep prices, altitudes and phone numbers unambiguous.
    num: (n) => n.toLocaleString(lang === 'ar' ? 'ar-u-nu-latn' : lang === 'ne' || lang === 'hi' ? `${lang}-u-nu-latn` : lang),
  }), [lang, dict, loading, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useI18n = () => useContext(Ctx);
// eslint-disable-next-line react-refresh/only-export-components
export const useT = () => useContext(Ctx).t;
export type { Key };
