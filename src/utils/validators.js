import { MAX_INPUT_CHARS } from './constants';

export function validateInput(type, text) {
  const t = (text || '').trim();
  if (!t) return 'Iltimos, avval tekshiriladigan matn yoki havolani kiriting.';
  if (t.length > MAX_INPUT_CHARS)
    return `Matn juda uzun (maksimum ${MAX_INPUT_CHARS} belgi). Kerakli qismini qisqartirib kiriting.`;
  if (type === 'url' && !/\S+\.\S+/.test(t))
    return "To'g'ri havola kiriting (masalan: https://example.uz).";
  if (type === 'sms' && t.length < 8)
    return "Matn juda qisqa. Kamida bir necha so'z kiriting.";
  if (type === 'contract' && t.length < 40)
    return "Shartnoma matni juda qisqa. Kamida bir necha band kiriting.";
  return null;
}
