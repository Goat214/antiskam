import { History, Trash2 } from 'lucide-react';
import { getRiskLevel } from '../utils/riskLevel';
import { TAB_LABELS } from '../utils/constants';

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('uz-UZ', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

export default function HistoryList({ items, onSelect, onDelete, onClear }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <History className="h-5 w-5 text-slate-500" /> Tekshiruvlar tarixi
        </h2>
        {items.length > 0 && (
          <button type="button" onClick={onClear} className="text-sm text-slate-500 hover:text-red-600">
            Hammasini tozalash
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500">Hozircha tarix bo'sh.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => {
            const level = getRiskLevel(item.result.risk_score);
            return (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <button type="button" onClick={() => onSelect(item)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${level.badge}`}>
                    {item.result.risk_score}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-800">{item.input_text}</span>
                    <span className="block text-xs text-slate-500">
                      {TAB_LABELS[item.input_type]} · {formatDate(item.created_at)}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label="O'chirish"
                  className="shrink-0 rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
