import { Link } from 'react-router-dom';
import { LabNav, LabFooter } from '../components/landing/LabLanding';
import { useAuth } from '../auth/AuthContext';
import { useLang } from '../i18n';
import { ROUTES } from '../routes/paths';
import { BOT_READY, BOT_URL, PLAN_LIMITS, PLAN_PRICES } from '../utils/plans';

export default function PricingPage() {
  const { t } = useLang();
  const { status } = useAuth();
  const current = status?.plan;

  const rows = (plan) => {
    const l = PLAN_LIMITS[plan];
    const monthly = plan !== 'free';
    return [
      ['text', monthly ? t('pricing.perMonth', { n: l.text }) : t('pricing.perDay', { n: l.text })],
      ['image', monthly ? t('pricing.perMonth', { n: l.image }) : t('pricing.once', { n: l.image })],
      ['file', monthly ? t('pricing.perMonth', { n: l.file }) : t('pricing.once', { n: l.file })],
      ['size', t('pricing.mb', { n: l.mb })],
    ];
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper font-lab text-lab antialiased">
      <LabNav check />
      <main className="grid-paper flex-1">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-6 py-12">
          <div>
            <h1 className="text-4xl font-bold leading-none tracking-tight lg:text-5xl">{t('pricing.title')}</h1>
            <p className="mt-3 max-w-xl text-lab-muted">{t('pricing.sub')}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {['free', 'pro', 'max'].map((plan) => (
              <article key={plan} className={`flex flex-col gap-5 border-2 border-lab p-6 shadow-hard ${current === plan ? 'bg-acid/30' : 'bg-paper-card'}`}>
                <div>
                  <h2 className="font-mono text-sm font-bold uppercase tracking-widest">{t(`pricing.${plan}`)}</h2>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="text-5xl font-bold tabular-nums">{PLAN_PRICES[plan]}</span>
                    <span className="font-mono text-xs text-lab-muted">{t('pricing.currency')} / {t('pricing.per')}</span>
                  </p>
                </div>
                <dl className="flex flex-col divide-y divide-lab-soft border-y border-lab-soft text-sm">
                  {rows(plan).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 py-2.5">
                      <dt className="text-lab-muted">{t(`pricing.rows.${k}`)}</dt>
                      <dd className="text-right font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto">
                  {current === plan ? (
                    <p className="border-2 border-lab bg-lab py-3 text-center font-mono text-xs font-bold uppercase tracking-widest text-acid">{t('pricing.current')}</p>
                  ) : plan === 'free' ? (
                    <Link to={ROUTES.CHECK} className="block border-2 border-lab bg-paper py-3 text-center font-mono text-xs font-bold uppercase tracking-widest hover:bg-paper-dim">{t('pricing.start')}</Link>
                  ) : BOT_READY ? (
                    <a href={BOT_URL} target="_blank" rel="noreferrer" className="block border-2 border-lab bg-acid py-3 text-center font-mono text-xs font-bold uppercase tracking-widest shadow-hard-sm">{t('pricing.pay')}</a>
                  ) : (
                    <p className="border-2 border-dashed border-lab py-3 text-center font-mono text-xs font-bold uppercase tracking-widest text-lab-muted">{t('pricing.soon')}</p>
                  )}
                </div>
              </article>
            ))}
          </div>

          <p className="max-w-3xl border border-lab bg-paper-dim p-4 text-sm leading-relaxed">{t('pricing.note')}</p>
        </div>
      </main>
      <LabFooter />
    </div>
  );
}