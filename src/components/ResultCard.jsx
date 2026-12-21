import { Info } from 'lucide-react';
import RiskMeter from './RiskMeter';

const label = 'font-mono text-xs font-bold uppercase tracking-widest';

function Notice({ children }) {
  return (
    <div className="flex gap-2 border border-lab bg-paper-dim p-3 text-sm">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

export default function ResultCard({ result }) {
  return (
    <section className="flex flex-col gap-6" aria-live="polite">
      {result.warning && <Notice>{result.warning}</Notice>}
      {result.source === 'mock' && !result.warning && <Notice>Demo rejim: AI kaliti topilmadi, shuning uchun oddiy kalit so'zlarga asoslangan tahlil ishlatildi.</Notice>}

      <RiskMeter score={result.risk_score} />
      <p className="border-2 border-dashed border-lab bg-paper p-5 leading-relaxed">{result.summary}</p>

      <div>
        <h3 className={`${label} mb-3 text-vermilion`}>Topilgan xavfli belgilar</h3>
        {result.red_flags.length === 0 ? (
          <p className="text-sm text-lab-muted">Aniq xavfli belgi topilmadi.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {result.red_flags.map((f, i) => (
              <li key={i} className="flex flex-col gap-2 border border-vermilion bg-vermilion-soft p-3.5">
                <span className="font-mono text-xs font-bold uppercase text-vermilion">[{i + 1}] {f.title}</span>
                {f.quote && <q className="break-words border-b-2 border-vermilion font-mono text-sm font-semibold">{f.quote}</q>}
                <p className="text-xs leading-snug">{f.explanation}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {result.advice && (
        <div className="border-2 border-lab bg-acid/40 p-4">
          <h3 className={`${label} mb-1`}>Amaliy maslahat</h3>
          <p className="text-sm leading-relaxed">{result.advice}</p>
        </div>
      )}

      {result.questions_to_ask.length > 0 && (
        <div className="border border-cobalt bg-cobalt-soft p-4">
          <h3 className={`${label} mb-2 text-cobalt`}>Qarshi tomondan so'rang</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {result.questions_to_ask.map((q, i) => <li key={i}>{q}</li>)}
          </ul>
        </div>
      )}

      <p className="font-mono text-xs text-lab-muted">Bu AI tahlili, rasmiy yuridik maslahat emas.</p>
    </section>
  );
}