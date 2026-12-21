import { useRef } from 'react';
import { FileText, Loader2, Microscope, Paperclip, X } from 'lucide-react';
import { TABS } from '../utils/constants';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt';

export default function CheckForm({ tab, onTabChange, value, onChange, onSubmit, loading, error, attachment, onFile, onRemoveAttachment }) {
  const current = TABS.find((t) => t.id === tab);
  const inputRef = useRef(null);
  const field = 'w-full border-2 border-lab bg-paper p-3 font-mono text-sm placeholder:text-lab-muted focus:border-cobalt focus:outline-none disabled:opacity-60';

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (f) onFile(f);
    e.target.value = '';
  };
  const handlePaste = (e) => {
    if (!current.multiline) return;
    const f = e.clipboardData?.files?.[0];
    if (f) { e.preventDefault(); onFile(f); }
  };
  const handleDrop = (e) => {
    if (!current.multiline) return;
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) onFile(f);
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
      onPaste={handlePaste}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="flex flex-col gap-4"
    >
      <div role="tablist" className="grid grid-cols-3 gap-2">
        {TABS.map(({ id, label }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} disabled={loading} onClick={() => onTabChange(id)}
            className={`border-2 border-lab px-2 py-2.5 font-mono text-xs font-semibold uppercase ${focus} ${tab === id ? 'bg-lab text-acid' : 'bg-paper hover:bg-paper-dim'}`}>
            {label}
          </button>
        ))}
      </div>

      <label htmlFor="check-input" className="font-mono text-xs uppercase tracking-wider text-lab-muted">Matnni joylang:</label>
      {current.multiline ? (
        <textarea id="check-input" rows={8} value={value} onChange={(e) => onChange(e.target.value)} placeholder={current.placeholder} disabled={loading} className={`${field} resize-y`} />
      ) : (
        <input id="check-input" type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={current.placeholder} disabled={loading} className={field} />
      )}

      {current.multiline && (
        <div className="flex flex-col gap-2">
          <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,application/pdf,.txt,text/plain" onChange={pick} className="hidden" />
          {attachment ? (
            <div className="flex items-center gap-3 border-2 border-lab bg-paper p-2">
              {attachment.preview
                ? <img src={attachment.preview} alt="" className="h-12 w-12 border border-lab object-cover" />
                : <FileText className="h-8 w-8 shrink-0" aria-hidden="true" />}
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{attachment.name}</span>
              <button type="button" onClick={onRemoveAttachment} disabled={loading} aria-label="Faylni olib tashlash" className="p-1.5 hover:text-vermilion">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => inputRef.current?.click()} disabled={loading}
              className={`flex items-center justify-center gap-2 border-2 border-dashed border-lab py-3 font-mono text-xs font-semibold uppercase hover:bg-paper-dim ${focus}`}>
              <Paperclip className="h-4 w-4" aria-hidden="true" /> Skrinshot yoki fayl biriktirish
            </button>
          )}
          <p className="font-mono text-xs text-lab-muted">PNG, JPG, WebP, PDF (3 MB gacha) yoki .txt. Skrinshotni Ctrl+V bilan ham qo'yishingiz mumkin.</p>
        </div>
      )}

      <p className="font-mono text-xs leading-relaxed text-lab-muted">
        Matn va fayllar tahlil uchun Google Gemini xizmatiga yuboriladi. Pasport va karta raqamlarini yashirib kiriting.
      </p>

      {error && <p role="alert" className="border border-vermilion bg-vermilion-soft p-3 text-sm text-vermilion">{error}</p>}

      <button type="submit" disabled={loading}
        className={`flex w-full items-center justify-center gap-2 border-2 border-lab bg-lab py-3 font-mono text-xs font-bold uppercase tracking-widest text-acid transition-colors hover:bg-vermilion hover:text-paper-card disabled:cursor-not-allowed disabled:opacity-60 ${focus}`}>
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Tekshirilmoqda...</> : <><Microscope className="h-4 w-4" aria-hidden="true" /> Rentgen tahlilini boshlash</>}
      </button>
    </form>
  );
}