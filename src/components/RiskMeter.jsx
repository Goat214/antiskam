import { getRiskLevel } from '../utils/riskLevel';

export default function RiskMeter({ score }) {
  const level = getRiskLevel(score);
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Xavf darajasi</p>
          <p className={`text-5xl font-bold leading-none ${level.text}`}>
            {score}
            <span className="text-xl font-medium text-slate-400"> / 100</span>
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${level.badge}`}>{level.label}</span>
      </div>
      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/70 ring-1 ring-slate-200">
        <div className={`h-full rounded-full ${level.bar}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}
