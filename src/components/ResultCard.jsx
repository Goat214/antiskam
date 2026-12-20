import { AlertTriangle, Lightbulb, HelpCircle, Info, Quote } from 'lucide-react';
import RiskMeter from './RiskMeter';
import { getRiskLevel } from '../utils/riskLevel';

export default function ResultCard({ result }) {
  const level = getRiskLevel(result.risk_score);

  return (
    <section className="space-y-4" aria-live="polite">
      {result.warning && (
        <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{result.warning}</p>
        </div>
      )}
      {result.source === 'mock' && !result.warning && (
        <div className="flex gap-2 rounded-lg border border-slate-200 bg-slate-100 p-3 text-sm text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Demo rejim: .env faylida AI kaliti topilmadi, shuning uchun kalit so'zlarga asoslangan oddiy tahlil ishlatildi.</p>
        </div>
      )}

      <div className={`rounded-xl border p-5 ${level.box}`}>
        <RiskMeter score={result.risk_score} />
        <p className="mt-4 text-slate-800">{result.summary}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <AlertTriangle className="h-5 w-5 text-red-500" /> Topilgan xavfli belgilar
        </h3>
        {result.red_flags.length === 0 ? (
          <p className="text-sm text-slate-500">Aniq xavfli belgi topilmadi.</p>
        ) : (
          <ul className="space-y-3">
            {result.red_flags.map((f, i) => (
              <li key={i} className="rounded-lg border border-slate-200 p-3">
                <p className="font-medium">{f.title}</p>
                {f.quote && (
                  <p className="mt-2 flex gap-2 rounded bg-slate-100 px-3 py-2 text-sm italic text-slate-700">
                    <Quote className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span className="break-words">{f.quote}</span>
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-600">{f.explanation}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {result.advice && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-2 flex items-center gap-2 font-semibold">
            <Lightbulb className="h-5 w-5 text-amber-500" /> Amaliy maslahat
          </h3>
          <p className="text-slate-700">{result.advice}</p>
        </div>
      )}

      {result.questions_to_ask.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-2 flex items-center gap-2 font-semibold">
            <HelpCircle className="h-5 w-5 text-blue-500" /> Qarshi tomondan so'rang
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-slate-700">
            {result.questions_to_ask.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-center text-xs text-slate-500">Bu AI tahlili, rasmiy yuridik maslahat emas.</p>
    </section>
  );
}
