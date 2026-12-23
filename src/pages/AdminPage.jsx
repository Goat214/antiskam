import { useState } from 'react';
import { LabNav, LabFooter } from '../components/landing/LabLanding';
import { useAuth } from '../auth/AuthContext';
import { API_ADMIN_GRANT } from '../services/api';

export default function AdminPage() {
  const { admin, loading, getToken } = useAuth();
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState('pro');
  const [days, setDays] = useState(30);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch(API_ADMIN_GRANT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await getToken()}` },
        body: JSON.stringify({ email, plan, days: Number(days) }),
      });
      const data = await res.json();
      if (res.ok) setMsg(`✅ ${data.email}: ${data.plan.toUpperCase()} ${new Date(data.expiresAt).toLocaleDateString()} gacha`);
      else if (data.error === 'user_not_found') setMsg("❌ Bunday email topilmadi. Foydalanuvchi avval saytga Google bilan kirgan bo'lishi kerak.");
      else setMsg(`❌ Xato: ${data.error}`);
    } catch {
      setMsg('❌ Serverga ulanib bo‘lmadi');
    } finally {
      setBusy(false);
    }
  };

  const field = 'w-full border-2 border-lab bg-paper p-3 font-mono text-sm focus:border-cobalt focus:outline-none';

  return (
    <div className="flex min-h-screen flex-col bg-paper font-lab text-lab antialiased">
      <LabNav check />
      <main className="grid-paper flex-1">
        <div className="mx-auto max-w-xl px-6 py-12">
          <h1 className="text-3xl font-bold">Admin: tarifni yoqish</h1>
          {loading ? <p className="mt-4">...</p> : !admin ? (
            <p className="mt-4 border border-vermilion bg-vermilion-soft p-3 text-sm text-vermilion">Ruxsat yo'q. Admin Google hisobi bilan kiring.</p>
          ) : (
            <form onSubmit={submit} className="mt-6 flex flex-col gap-4 border-2 border-lab bg-paper-card p-6 shadow-hard">
              <label className="flex flex-col gap-1 font-mono text-xs uppercase">Foydalanuvchi emaili
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
              </label>
              <label className="flex flex-col gap-1 font-mono text-xs uppercase">Tarif
                <select value={plan} onChange={(e) => setPlan(e.target.value)} className={field}>
                  <option value="pro">Pro</option>
                  <option value="max">Max</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 font-mono text-xs uppercase">Kun
                <input type="number" min="1" max="366" value={days} onChange={(e) => setDays(e.target.value)} className={field} />
              </label>
              <button type="submit" disabled={busy} className="border-2 border-lab bg-lab py-3 font-mono text-xs font-bold uppercase tracking-widest text-acid disabled:opacity-60">
                {busy ? '...' : 'Yoqish'}
              </button>
              {msg && <p className="text-sm">{msg}</p>}
            </form>
          )}
        </div>
      </main>
      <LabFooter />
    </div>
  );
}