import { Link } from 'react-router-dom';
import { LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLang } from '../i18n';
import { ROUTES } from '../routes/paths';

const btn = 'inline-flex items-center gap-2 border-2 border-lab bg-paper px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider hover:bg-paper-dim';

export default function AuthButton() {
  const { t } = useLang();
  const { enabled, loading, user, status, signIn, signOut } = useAuth();
  if (!enabled || loading) return null;

  if (!user) {
    return (
      <button type="button" onClick={signIn} aria-label={t('auth.login')} className={btn}>
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{t('auth.login')}</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {status && (
        <Link to={ROUTES.PRICING} className="bg-lab px-2 py-2 font-mono text-xs font-bold text-acid">{t(`usage.${status.plan}`)}</Link>
      )}
      <button type="button" onClick={signOut} aria-label={t('auth.logout')} className={btn}>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        <span className="hidden lg:inline">{t('auth.logout')}</span>
      </button>
    </div>
  );
}