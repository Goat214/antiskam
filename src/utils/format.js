const LOCALES = { uz: 'uz-UZ', ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' };

export function formatDate(iso, lang, withTime = true) {
  try {
    return new Date(iso).toLocaleString(LOCALES[lang], withTime ? { dateStyle: 'short', timeStyle: 'short' } : { dateStyle: 'short' });
  } catch {
    return iso || '';
  }
}