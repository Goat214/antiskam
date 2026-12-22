import { Trash2 } from 'lucide-react';
import { getRiskLevel } from '../utils/riskLevel';
import { useLang } from '../i18n';

const LOCALES = { uz: 'uz-UZ', ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' };

export default function HistoryList({ items, onSelect, onDelete, onClear }) {
  const { t, lang } = useLang();
  const formatDate = (iso) => {
    try { return new Date(iso).toLocaleString(LOCALES[lang], { dateStyle: 'short', timeStyle: 'short' }); } catch { return iso; }
  };

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3 border-b-2 border-lab pb-3">
        <div>
          <h2 className="text-2xl font-bold">{t('history.title')}</h2>
          <p className="font-mono text-xs text-lab-muted">{t('history.note')}</p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={onClear} className="font-mono text-xs uppercase tracking-wider hover:text-vermilion">{t('history.clear')}</button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="border-2 border-dashed border-lab-soft p-5 text-sm text-lab-muted">{t('history.empty')}</p>
      ) : (
        <ul className="divide-y-2 divide-lab border-2 border-lab bg-paper-card">
          {items.map((item) => {
            const level = getRiskLevel(item.result.risk_score);
            return (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <button type="button" onClick={() => onSelect(item)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className={`shrink-0 px-2.5 py-1 font-mono text-xs font-bold ${level.badge}`}>{item.result.risk_score}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-sm">{item.input_text}</span>
                    <span className="block font-mono text-xs text-lab-muted">{t(`check.tabs.${item.input_type}`)} // {formatDate(item.created_at)}</span>
                  </span>
                </button>
                <button type="button" onClick={() => onDelete(item.id)} aria-label={t('history.del')} className="shrink-0 p-1.5 text-lab-muted hover:text-vermilion">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}