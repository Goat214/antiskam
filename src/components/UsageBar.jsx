import { useLang } from '../i18n';
import { formatDate } from '../utils/format';

export default function UsageBar({ status }) {
  const { t, lang } = useLang();
  if (!status) return null;

  return (
    <div className="border border-lab bg-paper-dim p-3 font-mono text-xs">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="bg-lab px-2 py-0.5 font-bold text-acid">{t(`usage.${status.plan}`)}</span>
        {['text', 'image', 'file'].map((k) => (
          <span key={k} className="whitespace-nowrap">
            {t(`usage.${k}`)} <b className="tabular-nums">{status.used[k]}/{status.limits[k]}</b>
          </span>
        ))}
      </div>
      <p className="mt-2 text-lab-muted">
        {status.plan === 'free'
          ? <>{status.resetsAt && <>{t('usage.resets', { time: formatDate(status.resetsAt, lang) })}. </>}{t('usage.once')}</>
          : t('usage.until', { time: formatDate(status.expiresAt, lang, false) })}
      </p>
    </div>
  );
}