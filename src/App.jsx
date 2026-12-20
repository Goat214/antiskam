import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import CheckForm from './components/CheckForm';
import ResultCard from './components/ResultCard';
import HistoryList from './components/HistoryList';
import { analyze } from './services/analyzer';
import { loadHistory, saveCheck, deleteCheck, clearHistory } from './services/historyService';
import { validateInput } from './utils/validators';

export default function App() {
  const prefill = useLocation().state;
  const [tab, setTab] = useState(prefill?.tab || 'sms');
  const [texts, setTexts] = useState({ sms: '', url: '', contract: '', ...(prefill?.text ? { [prefill.tab]: prefill.text } : {}) });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => loadHistory());
  const resultRef = useRef(null);

  const scrollToResult = () =>
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);

  const handleSubmit = async () => {
    const problem = validateInput(tab, texts[tab]);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const res = await analyze(tab, texts[tab]);
      setResult(res);
      setHistory(await saveCheck(tab, texts[tab].trim(), res));
      scrollToResult();
    } catch (e) {
      console.error(e);
      setError("Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.");
    } finally {
      setLoading(false);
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
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <header className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold">Antiskam</h1>
        <p className="mt-1 text-slate-600">
          SMS, havola yoki shartnomadagi firibgarlik va yashirin xavflarni tekshiring
        </p>
      </header>

      <CheckForm
        tab={tab}
        onTabChange={(t) => {
          setTab(t);
          setError('');
        }}
        value={texts[tab]}
        onChange={(v) => setTexts((prev) => ({ ...prev, [tab]: v }))}
        onSubmit={handleSubmit}
        loading={loading}
        error={error}
      />

      <div ref={resultRef}>{result && <ResultCard result={result} />}</div>

      <HistoryList
        items={history}
        onSelect={handleSelectHistory}
        onDelete={(id) => setHistory(deleteCheck(id))}
        onClear={() => setHistory(clearHistory())}
      />
    </div>
  );
}
