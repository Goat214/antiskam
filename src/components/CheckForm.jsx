import { useRef, useState } from 'react';
import { Camera, FileText, Image as ImageIcon, Loader2, Microscope, Paperclip, X } from 'lucide-react';
import { TABS } from '../utils/constants';
import CameraCapture from './CameraCapture';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt';

const SOURCES = [
  { id: 'camera', label: 'Kamera', hint: 'Hozir suratga olish', icon: Camera },
  { id: 'photo', label: 'Rasm', hint: 'Galereya yoki skrinshot', icon: ImageIcon },
  { id: 'file', label: 'Fayl', hint: 'PDF, Word, TXT', icon: FileText },
];

export default function CheckForm({ tab, onTabChange, value, onChange, onSubmit, loading, error, notice, attachment, onFile, onRemoveAttachment }) {
  const current = TABS.find((t) => t.id === tab);
  const [open, setOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const inputs = { camera: useRef(null), photo: useRef(null), file: useRef(null) };
  const field = 'w-full border-2 border-lab bg-paper p-3 font-mono text-sm placeholder:text-lab-muted focus:border-cobalt focus:outline-none disabled:opacity-60';

  const choose = (id) => {
    setOpen(false);
    if (id === 'camera' && navigator.mediaDevices?.getUserMedia) {
      setCameraOpen(true);
      return;
    }
    inputs[id].current?.click();
  };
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
      className="flex min-w-0 flex-col gap-4"
      >
        {cameraOpen && (
          <CameraCapture
            onClose={() => setCameraOpen(false)}
            onCapture={(f) => { setCameraOpen(false); onFile(f); }}
            onFallback={() => { setCameraOpen(false); inputs.camera.current?.click(); }}
          />
        )}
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
          <input ref={inputs.camera} type="file" accept="image/*" capture="environment" onChange={pick} className="hidden" />
          <input ref={inputs.photo} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="hidden" />
          <input ref={inputs.file} type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={pick} className="hidden" />

          {attachment ? (
            <div className="flex items-center gap-3 border-2 border-lab bg-paper p-2">
              {attachment.preview
                ? <img src={attachment.preview} alt="" className="h-12 w-12 border border-lab object-cover" />
                : <FileText className="h-8 w-8 shrink-0" aria-hidden="true" />}
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{attachment.name}</span>
              <button type="button" onClick={onRemoveAttachment} disabled={loading} aria-label="Faylni olib tashlash" className="p-2 hover:text-vermilion">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <button type="button" aria-haspopup="menu" aria-expanded={open} disabled={loading} onClick={() => setOpen((o) => !o)}
                className={`flex w-full items-center justify-center gap-2 border-2 border-dashed border-lab py-3 font-mono text-xs font-semibold uppercase hover:bg-paper-dim ${focus}`}>
                <Paperclip className="h-4 w-4" aria-hidden="true" /> Skrinshot yoki fayl biriktirish
              </button>
              {open && (
                <>
                  <button type="button" aria-label="Menyuni yopish" onClick={() => setOpen(false)} className="fixed inset-0 z-10 cursor-default" />
                  <div role="menu" className="absolute bottom-full left-0 z-20 mb-2 w-full border-2 border-lab bg-paper-card shadow-hard-sm">
                    {SOURCES.map(({ id, label, hint, icon: Icon }) => (
                      <button key={id} type="button" role="menuitem" onClick={() => choose(id)}
                        className="flex w-full items-center gap-3 border-b border-lab-soft px-4 py-3.5 text-left last:border-b-0 hover:bg-paper-dim">
                        <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                        <span>
                          <span className="block font-semibold">{label}</span>
                          <span className="block font-mono text-xs text-lab-muted">{hint}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
          <p className="font-mono text-xs text-lab-muted">Rasm, PDF (3 MB gacha), Word (.docx) yoki .txt. Kompyuterda skrinshotni Ctrl+V bilan ham qo'yish mumkin.</p>
        </div>
      )}

      {notice && <p className="border border-lab bg-paper-dim p-3 text-sm">{notice}</p>}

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