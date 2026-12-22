import { LANGS, useLang } from '../i18n';

export default function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value)}
      aria-label={t('nav.lang')}
      className="cursor-pointer border-2 border-lab bg-paper px-2 py-2 font-mono text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
    >
      {LANGS.map((l) => (
        <option key={l.code} value={l.code}>{l.short}</option>
      ))}
    </select>
  );
}