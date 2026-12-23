import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import uz from './uz';
import ru from './ru';
import kg from './kg';
import en from './en';
import extra from './extra';

export const LANGS = [
  { code: 'uz', short: 'UZ', label: "O'zbekcha" },
  { code: 'ru', short: 'RU', label: 'Русский' },
  { code: 'kg', short: 'KG', label: 'Кыргызча' },
  { code: 'en', short: 'EN', label: 'English' },
];

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => {
  const out = { ...a };
  for (const k of Object.keys(b)) out[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k];
  return out;
};

const DICTS = { uz: merge(uz, extra.uz), ru: merge(ru, extra.ru), kg: merge(kg, extra.kg), en: merge(en, extra.en) };
const STORAGE_KEY = 'antiskam_lang';

function detectLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && DICTS[saved]) return saved;
  } catch { /* localStorage yo'q */ }
  const nav = (navigator.language || '').toLowerCase();
  if (nav.startsWith('ru')) return 'ru';
  if (nav.startsWith('ky')) return 'kg';
  if (nav.startsWith('en')) return 'en';
  return 'uz';
}

export function translate(lang, key, vars) {
  const get = (dict) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
  let value = get(DICTS[lang]);
  if (value === undefined) value = get(DICTS.uz);
  if (typeof value === 'string' && vars) {
    value = value.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? ''));
  }
  return value === undefined ? key : value;
}

const LangContext = createContext({ lang: 'uz', setLang: () => {}, t: (key) => key });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(detectLang);

  const setLang = (code) => {
    setLangState(code);
    try { localStorage.setItem(STORAGE_KEY, code); } catch { /* e'tibor bermaymiz */ }
  };

  useEffect(() => {
    document.documentElement.lang = lang === 'kg' ? 'ky' : lang;
    document.title = translate(lang, 'meta.title');
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: (key, vars) => translate(lang, key, vars) }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);