import { Link } from 'react-router-dom';
import { LabNav, LabFooter } from '../components/landing/LabLanding';
import { ROUTES } from '../routes/paths';
import { useLang } from '../i18n';

export default function NotFoundPage() {
  const { t } = useLang();
  return (
    <div className="flex min-h-screen flex-col bg-paper font-lab text-lab antialiased">
      <LabNav check />
      <main className="grid-paper flex flex-1 items-center">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-16">
          <p className="font-mono text-7xl font-bold text-vermilion">404</p>
          <h1 className="text-4xl font-bold tracking-tight">{t('notFound.title')}</h1>
          <p className="max-w-md text-lab-muted">{t('notFound.text')}</p>
          <div className="flex flex-wrap gap-3">
            <Link to={ROUTES.HOME} className="border-2 border-lab bg-paper px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider shadow-hard-sm">{t('notFound.home')}</Link>
            <Link to={ROUTES.CHECK} className="border-2 border-lab bg-acid px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider shadow-hard-sm">{t('notFound.check')}</Link>
          </div>
        </div>
      </main>
      <LabFooter />
    </div>
  );
}