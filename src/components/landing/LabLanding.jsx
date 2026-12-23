import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Microscope, Plus } from 'lucide-react';
import { ROUTES } from '../../routes/paths';
import { useLang } from '../../i18n';
import LangSwitch from '../LangSwitch';
import { LAB_HREFS, SPEC } from '../../pages/landing/labContent';
import logo from "../../images/antiskam_logo.png";
import AuthButton from '../AuthButton';

const mono = 'font-mono text-xs uppercase tracking-widest';
const TONES = {
  vermilion: 'bg-vermilion-soft text-vermilion border-vermilion',
  cobalt: 'bg-cobalt-soft text-cobalt border-cobalt',
};
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt';
const TAB_TO_CHECK = { sms: 'sms', link: 'url', contract: 'contract' };

export function Logo() {
  return (
    <span className="flex h-9 w-8 items-center justify-center overflow-hidden  text-acid">
      <img
        src={logo}
        alt="AntiSkam AI"
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export function LabNav({ check = false }) {
  const { t } = useLang();
  const links = t('nav.links');
  return (
    <header className="sticky top-0 z-40 border-b-2 border-lab bg-paper">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:gap-6 sm:px-6">
        <div className="flex items-center gap-4">
          <Link to={ROUTES.HOME} className={`inline-flex items-center gap-2.5 text-xl font-bold tracking-tight ${focus}`}>
            <Logo /> ANTISKAM
          </Link>
          
        </div>
        {!check && (
          <nav aria-label="Main" className={`hidden items-center gap-8 md:flex ${mono} tracking-wider`}>
            {LAB_HREFS.map(([n, href], i) => <a key={href} href={href} className="transition-colors hover:text-vermilion">[{n}] {links[i]}</a>)}
          </nav>
        )}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to={ROUTES.PRICING} className={`hidden ${mono} font-bold tracking-wider hover:text-vermilion md:inline`}>{t('auth.pricing')}</Link>
          <LangSwitch />
          <AuthButton />
          {check ? (
            <Link to={ROUTES.HOME} className={`hidden items-center border-2 border-lab bg-paper px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider shadow-hard-sm transition-transform hover:translate-x-0.5 hover:translate-y-0.5 sm:inline-flex ${focus}`}>
              {t('nav.home')}
            </Link>
          ) : (
            <Link to={ROUTES.CHECK} className={`hidden items-center gap-2 border-2 border-lab bg-acid px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider shadow-hard-sm transition-transform hover:translate-x-0.5 hover:translate-y-0.5 sm:inline-flex ${focus}`}>
              {t('nav.check')} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function LabFooter() {
  const { t } = useLang();
  return (
    <footer className="border-t-2 border-lab bg-paper-dim">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-6 py-5 font-mono text-xs md:flex-row md:justify-between">
        <span className="font-bold">{t('footer.brand')}</span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-lab-muted">
          <Link to={ROUTES.PRICING} className="font-bold text-lab underline">{t('auth.pricing')}</Link>
          {t('footer.copy')}
        </span>
      </div>
    </footer>
  );
}

function Desk() {
  const { t } = useLang();
  const [key, setKey] = useState('sms');
  const [text, setText] = useState('');
  const navigate = useNavigate();
  const s = SPEC[key];
  const tx = t(`specimens.${key}`);
  const parts = tx.parts.map((part, i) => ({ part, ...(s.marks[i] || {}) }));

  const submit = (e) => {
    e.preventDefault();
    navigate(ROUTES.CHECK, { state: text.trim() ? { tab: TAB_TO_CHECK[key], text: text.trim() } : null });
  };

  return (
    <div id="ekspertiza" className="grid grid-cols-1 border-2 border-lab bg-paper-card shadow-hard lg:grid-cols-12">
      <div className="flex min-w-0 flex-col justify-between gap-6 border-b-2 border-lab p-6 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:p-8">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2 border-b border-lab-soft pb-3">
            <span className={`${mono} font-semibold text-lab-muted`}>{t('desk.sample')}</span>
            <span className="border border-vermilion bg-vermilion-soft px-2 py-0.5 font-mono text-xs text-vermilion">{t('desk.demo')}</span>
          </div>
          <div className="grid grid-cols-3 gap-2" role="tablist">
            {Object.keys(SPEC).map((k) => (
              <button key={k} role="tab" aria-selected={k === key} onClick={() => setKey(k)}
                className={`border-2 border-lab px-2 py-2.5 font-mono text-xs font-semibold uppercase ${focus} ${k === key ? 'bg-lab text-acid' : 'bg-paper hover:bg-paper-dim'}`}>
                {t(`desk.tabs.${k}`)}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="flex flex-col gap-3 pt-2">
            <label htmlFor="lab-input" className={`${mono} tracking-wider text-lab-muted`}>{t('desk.inputLabel')}</label>
            <textarea id="lab-input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('desk.placeholder')}
              className="w-full border-2 border-lab bg-paper p-3 font-mono text-sm placeholder:text-lab-muted focus:border-cobalt focus:outline-none" />
            <button type="submit" className={`flex w-full items-center justify-center gap-2 border-2 border-lab bg-lab py-3 font-mono text-xs font-bold uppercase tracking-widest text-acid transition-colors hover:bg-vermilion hover:text-paper-card ${focus}`}>
              <Microscope className="h-4 w-4" aria-hidden="true" /> {t('desk.start')}
            </button>
          </form>
        </div>
        <div className="flex items-center justify-between border-t border-lab-soft pt-4 font-mono text-xs text-lab-muted">
          <span>{t('desk.real')}</span>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-6 bg-paper-card p-6 lg:col-span-7 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-lab-soft pb-4">
          <div className="flex items-center gap-3">
            <span className={`border border-lab bg-paper-dim px-2.5 py-1 ${mono}`}>{tx.type}</span>
            <span className="font-mono text-xs text-lab-muted">ID: {s.id}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className={`${mono} text-lab-muted`}>{t('desk.risk')}:</span>
            <span className="font-mono text-2xl font-bold tabular-nums text-vermilion">{s.score}/100</span>
            <span className="bg-vermilion px-2.5 py-1 font-mono text-xs font-bold uppercase text-paper-card">{tx.verdict}</span>
          </div>
        </div>
        <div className="border-2 border-dashed border-lab bg-paper p-5">
          <p className={`font-mono text-base leading-relaxed ${s.mono ? 'break-all' : ''}`}>
            {parts.map((p, i) => p.n
              ? <mark key={i} className={`border-b-2 px-1 font-semibold ${TONES[p.tone || 'vermilion']}`}>{p.part} [{p.n}]</mark>
              : <span key={i}>{p.part}</span>)}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {tx.notes.map(([title, desc], i) => (
            <div key={title} className={`flex flex-col gap-1 border p-3.5 ${TONES[parts.find((p) => p.n === i + 1)?.tone || 'vermilion']}`}>
              <span className="font-mono text-xs font-bold uppercase">[{i + 1}] {title}</span>
              <p className="text-xs leading-snug text-lab">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LabLanding() {
  const { t } = useLang();
  return (
    <div className="flex min-h-screen flex-col bg-paper font-lab text-lab antialiased">
      <LabNav />
      <main className="flex-1">
        <section className="grid-paper border-b-2 border-lab">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-12 px-6 py-12 lg:py-16">
            <div className="grid items-end gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-8">
                <div className={`inline-flex items-center gap-2 self-start bg-lab px-3 py-1 text-acid ${mono}`}>
                  <span className="h-2 w-2 rounded-full bg-acid" /> {t('hero.pill')}
                </div>
                <h1 className="text-4xl font-bold leading-none tracking-tight text-balance lg:text-6xl">
                  {t('hero.l1')}<br />{t('hero.l2')}<br />{t('hero.l3')} <span className="inline-block border-b-4 border-lab bg-acid px-2">{t('hero.hl')}</span>
                </h1>
              </div>
              <div className="flex flex-col gap-4 lg:col-span-4 lg:pb-2">
                <p className="leading-relaxed text-lab-muted">{t('hero.p')}</p>
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                  <span className="border border-lab bg-paper-card px-2.5 py-1">{t('hero.chip1')}</span>
                  <span className="border border-lab bg-paper-card px-2.5 py-1">{t('hero.chip2')}</span>
                </div>
              </div>
            </div>
            <Desk />
          </div>
        </section>

        <section id="arxiv" className="border-b-2 border-lab bg-paper-card">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-6 py-16">
            <div className="flex flex-col justify-between gap-4 border-b-2 border-lab pb-6 md:flex-row md:items-end">
              <div>
                <span className={`${mono} text-vermilion`}>{t('archive.tag')}</span>
                <h2 className="mt-1 text-3xl font-bold lg:text-4xl">{t('archive.title')}</h2>
              </div>
              <p className="max-w-sm font-mono text-xs text-lab-muted">{t('archive.side')}</p>
            </div>
            <div className="grid border-l-2 border-t-2 border-lab md:grid-cols-2 lg:grid-cols-4">
              {t('archive.items').map((a, i) => (
                <article key={a.title} className="flex flex-col justify-between gap-6 border-b-2 border-r-2 border-lab bg-paper p-6 transition-colors hover:bg-acid/25">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold">CASE // 0{i + 1}</span>
                      <span className="bg-vermilion px-2 py-0.5 uppercase text-paper-card">{a.badge}</span>
                    </div>
                    <h3 className="text-xl font-bold">{a.title}</h3>
                    <p className="text-sm leading-relaxed text-lab-muted">{a.text}</p>
                  </div>
                  <span className="border-t border-lab-soft pt-3 font-mono text-xs">{a.signal}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="protokol" className="border-b-2 border-lab bg-lab text-paper">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-6 py-16 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-5">
              <span className={`${mono} text-acid`}>{t('protocol.tag')}</span>
              <h2 className="text-3xl font-bold lg:text-4xl">{t('protocol.title')}</h2>
              <p className="max-w-md text-paper/70">{t('protocol.sub')}</p>
            </div>
            <ol className="divide-y divide-paper/25 border-y border-paper/25 lg:col-span-7">
              {t('protocol.items').map((p, i) => (
                <li key={p.title} className="grid gap-2 py-5 md:grid-cols-[7rem_12rem_1fr] md:gap-6">
                  <span className="font-mono text-xs text-acid">STEP_0{i + 1}</span>
                  <h3 className="font-bold">{p.title}</h3>
                  <p className="text-sm leading-relaxed text-paper/70">{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="savollar">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-6 py-16 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-4">
              <span className={`${mono} text-vermilion`}>{t('faq.tag')}</span>
              <h2 className="text-3xl font-bold lg:text-4xl">{t('faq.title')}</h2>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-8">
              {t('faq.items').map((f, i) => (
                <details key={f.q} className="group border-2 border-lab bg-paper-card px-5 py-4" open={i === 0}>
                  <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 font-semibold ${focus} [&::-webkit-details-marker]:hidden`}>
                    {f.q}<Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-lab-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <LabFooter />
    </div>
  );
}