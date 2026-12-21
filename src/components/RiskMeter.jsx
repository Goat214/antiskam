import { getRiskLevel } from '../utils/riskLevel';

export default function RiskMeter({ score }) {
  const level = getRiskLevel(score);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs uppercase tracking-widest text-lab-muted">Xavf indeksi</span>
          <span className={`font-mono text-4xl font-bold tabular-nums ${level.text}`}>{score}<span className="text-lg text-lab-muted">/100</span></span>
        </div>
        <span className={`px-2.5 py-1 font-mono text-xs font-bold uppercase ${level.badge}`}>{level.label}</span>
      </div>
      <div className="mt-3 h-3 w-full border-2 border-lab bg-paper">
        <div className={`h-full ${level.bar}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}