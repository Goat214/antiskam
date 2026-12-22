import { MAX_INPUT_CHARS } from './constants';

// Xato bo'lsa { key, vars } qaytaradi (tarjima komponentda qilinadi)
export function validateInput(type, text) {
  const value = (text || '').trim();
  if (!value) return { key: 'err.empty' };
  if (value.length > MAX_INPUT_CHARS) return { key: 'err.tooLong', vars: { max: MAX_INPUT_CHARS } };
  if (type === 'url' && !/\S+\.\S+/.test(value)) return { key: 'err.badUrl' };
  if (type === 'sms' && value.length < 8) return { key: 'err.smsShort' };
  if (type === 'contract' && value.length < 40) return { key: 'err.contractShort' };
  return null;
}