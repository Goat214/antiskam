import { Loader2, ShieldCheck, Lock } from 'lucide-react';
import { TABS } from '../utils/constants';

export default function CheckForm({ tab, onTabChange, value, onChange, onSubmit, loading, error }) {
  const current = TABS.find((t) => t.id === tab);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div role="tablist" className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            disabled={loading}
            onClick={() => onTabChange(id)}
            className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium transition ${
              tab === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {current.multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          placeholder={current.placeholder}
          disabled={loading}
          className="w-full resize-y rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={current.placeholder}
          disabled={loading}
          className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      )}

      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
        <Lock className="h-3.5 w-3.5" />
        Pasport yoki karta raqamlaringizni yashirib kiritsangiz ham ishlaydi.
      </p>

      {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Tekshirilmoqda...
          </>
        ) : (
          <>
            <ShieldCheck className="h-5 w-5" /> Xavfni tekshirish
          </>
        )}
      </button>
    </form>
  );
}
