import { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { useLang } from '../i18n';

export default function CameraCapture({ onCapture, onClose, onFallback }) {
  const { t } = useLang();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setReady(true);
      } catch (e) {
        if (!cancelled) {
          setError(e?.name === 'NotAllowedError'
            ? 'err.camDenied'
            : 'err.camFail');
        }
      }
    })();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const scale = Math.min(1, 1400 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) onCapture(new File([blob], `kamera-${Date.now()}.jpg`, { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.85);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={t('camera.title')} className="fixed inset-0 z-50 flex flex-col bg-lab text-paper">
      <div className="flex items-center justify-between p-4">
        <span className="font-mono text-xs uppercase tracking-widest">{t('camera.title')}</span>
        <button type="button" onClick={onClose} aria-label={t('camera.close')} className="p-2">
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <video ref={videoRef} muted playsInline className="h-full w-full object-contain" />
        {error && (
          <div className="absolute inset-x-4 top-4 border-2 border-vermilion bg-paper-card p-4 text-sm text-lab">
            <p>{t(error)}</p>
            <button type="button" onClick={onFallback} className="mt-3 border-2 border-lab bg-acid px-4 py-2 font-mono text-xs font-bold uppercase">
              {t('camera.fallback')}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center p-6">
        <button type="button" onClick={capture} disabled={!ready}
          className="flex items-center gap-2 border-2 border-acid bg-acid px-8 py-3 font-mono text-sm font-bold uppercase text-lab disabled:opacity-40">
          <Camera className="h-5 w-5" aria-hidden="true" /> {t('camera.shoot')}
        </button>
      </div>
    </div>
  );
}