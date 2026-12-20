// Apostrof turlarini bitta belgiga keltiradi (uzunlik O'ZGARMAYDI — indekslar mos qoladi)
export function normalizeText(s) {
  return String(s).replace(/[ʻʼ’‘`´]/g, "'");
}

const TLDS = 'xyz|top|click|icu|buzz|cfd|vip|work|loan|site|online|shop|live|monster|rest|gq|tk|ml|cf';

export function extractUrls(text) {
  const found = new Set();
  const a = text.match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) || [];
  const b = text.match(new RegExp(`\\b[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.(?:${TLDS})\\b[^\\s<>"']*`, 'gi')) || [];
  [...a, ...b].forEach((u) => found.add(u.replace(/[.,;!?)]+$/, '')));
  const all = [...found];
  // boshqa havola ichida to'liq mavjud bo'lgan takroriy topilmalarni olib tashlaymiz
  return all.filter((u) => !all.some((v) => v !== u && v.includes(u)));
}

export function quoteAround(original, index, length) {
  const start = Math.max(0, index - 25);
  const end = Math.min(original.length, index + length + 45);
  let snippet = original.slice(start, end).replace(/\s+/g, ' ').trim();
  if (start > 0) snippet = '…' + snippet;
  if (end < original.length) snippet += '…';
  return snippet;
}
