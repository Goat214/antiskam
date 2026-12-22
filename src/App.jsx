import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LabNav, LabFooter } from './components/landing/LabLanding';
import CheckForm from './components/CheckForm';
import ResultCard from './components/ResultCard';
import HistoryList from './components/HistoryList';
import { analyze } from './services/analyzer';
import { loadHistory, saveCheck, deleteCheck, clearHistory } from './services/historyService';
import { validateInput } from './utils/validators';
import { prepareFile } from './utils/fileHelpers';
import { MAX_INPUT_CHARS } from './utils/constants';
import { useLang } from './i18n';

export default function App() {
  const { t, lang } = useLang();
  const prefill = useLocation().state;
  const [tab, setTab] = useState(prefill?.tab || 'sms');
  const [texts, setTexts] = useState({ sms: '', url: '', contract: '', ...(prefill?.text ? { [prefill.tab]: prefill.text } : {}) });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [result, setResult] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [history, setHistory] = useState(() => loadHistory());
  const resultRef = useRef(null);

  const scrollToResult = () =>
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);

  const handleSubmit = async () => {
    if (!attachment) {
      const problem = validateInput(tab, texts[tab]);
      if (problem) {
        setError(t(problem.key, problem.vars));
        return;
      }
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const res = await analyze(tab, texts[tab], attachment, lang);
      setResult(res);
      const label = texts[tab].trim() || `[${attachment?.name || 'file'}] ${(res.summary || '').slice(0, 70)}`;
      setHistory(await saveCheck(tab, label, res));
      setAttachment(null);
      scrollToResult();
    } catch (e) {
      console.error(e);
      setError(e?.message || t('err.unexpected'));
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
        setNotice(full.length > MAX_INPUT_CHARS ? t('check.long', { n: MAX_INPUT_CHARS }) : '');
      } else {
        setAttachment(p);
        setNotice('');
      }
      setError('');
    } catch (e) {
      setError(t(e.message));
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
            <h1 className="text-4xl font-bold leading-none tracking-tight lg:text-5xl">{t('check.title')}</h1>
            <p className="mt-3 max-w-xl text-lab-muted">{t('check.sub')}</p>
          </div>

          <div className="grid grid-cols-1 border-2 border-lab bg-paper-card shadow-hard lg:grid-cols-12">
            <div className="min-w-0 border-b-2 border-lab p-6 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:p-8">
              <CheckForm
                tab={tab}
                onTabChange={(id) => { setTab(id); setError(''); setNotice(''); if (id === 'url') setAttachment(null); }}
                value={texts[tab]}
                onChange={(v) => setTexts((prev) => ({ ...prev, [tab]: v }))}
                onSubmit={handleSubmit}
                loading={loading}
                error={error}
                notice={notice}
                attachment={attachment}
                onFile={handleFile}
                onRemoveAttachment={() => setAttachment(null)}
              />
            </div>
            <div ref={resultRef} className="min-w-0 p-6 lg:col-span-7 lg:p-8">
              {result ? (
                <ResultCard result={result} />
              ) : (
                <div className="flex h-full min-h-[16rem] items-center justify-center border-2 border-dashed border-lab-soft p-6 text-center font-mono text-sm text-lab-muted">
                  {loading ? t('check.working') : t('check.empty')}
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
      <LabFooter />
    </div>
  );
}