import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LabNav } from './components/landing/LabLanding';
import CheckForm from './components/CheckForm';
import ResultCard from './components/ResultCard';
import HistoryList from './components/HistoryList';
import { analyze } from './services/analyzer';
import { loadHistory, saveCheck, deleteCheck, clearHistory } from './services/historyService';
import { validateInput } from './utils/validators';
import { prepareFile } from './utils/fileHelpers';
import { MAX_INPUT_CHARS } from './utils/constants';

export default function App() {
  const prefill = useLocation().state;
  const [tab, setTab] = useState(prefill?.tab || 'sms');
  const [texts, setTexts] = useState({ sms: '', url: '', contract: '', ...(prefill?.text ? { [prefill.tab]: prefill.text } : {}) });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [notice, setNotice] = useState('');
  const [history, setHistory] = useState(() => loadHistory());
  const resultRef = useRef(null);

  const scrollToResult = () =>
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);

  const handleSubmit = async () => {
    if (!attachment) {
      const problem = validateInput(tab, texts[tab]);
      if (problem) {
        setError(problem);
        return;
      }
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const res = await analyze(tab, texts[tab], attachment);
      setResult(res);
      const label = texts[tab].trim() || `[Fayl] ${(res.summary || '').slice(0, 70)}`;
      setHistory(await saveCheck(tab, label, res));
      setAttachment(null);
      scrollToResult();
    } catch (e) {
      console.error(e);
      setError(e?.message || "Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const handleFile = async (file) => {
    try {
      const p = await prepareFile(file);
      if (p.kind === 'text') {
        const full = p.text.trim();
        setTexts((prev) => ({ ...prev, [tab]: full.slice(0, MAX_INPUT_CHARS) }));
        setAttachment(null);
        setNotice(full.length > MAX_INPUT_CHARS ? `Fayl uzun, birinchi ${MAX_INPUT_CHARS} belgi tekshiriladi.` : '');
      } else {
        setAttachment(p);
        setNotice('');
      }
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  const handleSelectHistory = (item) => {
    setTab(item.input_type);
    setTexts((prev) => ({ ...prev, [item.input_type]: item.input_text }));
    setResult(item.result);
    setError('');
    scrollToResult();
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper font-lab text-lab antialiased">
      <LabNav check />
      <main className="grid-paper flex-1">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-12 px-6 py-12">
          <div>
            <h1 className="text-4xl font-bold leading-none tracking-tight lg:text-5xl">Matnni tekshiring</h1>
            <p className="mt-3 max-w-xl text-lab-muted">SMS, havola yoki shartnomadagi firibgarlik va yashirin xavflarni toping.</p>
          </div>

          <div className="grid grid-cols-1 border-2 border-lab bg-paper-card shadow-hard lg:grid-cols-12">
            <div className="border-b-2 border-lab p-6 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:p-8">
            <CheckForm
                tab={tab}
                onTabChange={(t) => { setTab(t); setError(''); setNotice(''); if (t === 'url') setAttachment(null); }}
                notice={notice}
                value={texts[tab]}
                onChange={(v) => setTexts((prev) => ({ ...prev, [tab]: v }))}
                onSubmit={handleSubmit}
                loading={loading}
                error={error}
                attachment={attachment}
                onFile={handleFile}
                onRemoveAttachment={() => setAttachment(null)}
              />
            </div>
            <div ref={resultRef} className="p-6 lg:col-span-7 lg:p-8">
              {result ? (
                <ResultCard result={result} />
              ) : (
                <div className="flex h-full min-h-[16rem] items-center justify-center border-2 border-dashed border-lab-soft p-6 text-center font-mono text-sm text-lab-muted">
                  {loading ? "AI matnni o'qiyapti..." : 'Natija shu yerda chiqadi. Matnni joylab, tahlilni boshlang.'}
                </div>
              )}
            </div>
          </div>

          <HistoryList
            items={history}
            onSelect={handleSelectHistory}
            onDelete={(id) => setHistory(deleteCheck(id))}
            onClear={() => setHistory(clearHistory())}
          />
        </div>
      </main>
      <footer className="border-t-2 border-lab bg-paper-dim">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-6 py-5 font-mono text-xs md:flex-row md:justify-between">
          <span className="font-bold">ANTISKAM // XAVFSIZLIK LABORATORIYASI</span>
          <span className="text-lab-muted">© 2026 Antiskam. Yordamchi vosita, yuridik maslahat emas.</span>
        </div>
      </footer>
    </div>
  );
}
