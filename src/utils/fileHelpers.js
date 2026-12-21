const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp'];
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MAX_PDF = 3 * 1024 * 1024;
const MAX_DOCX = 5 * 1024 * 1024;
const MAX_TXT = 2 * 1024 * 1024;
const MAX_SIDE = 1400;

const readAs = (file, method) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Faylni o'qib bo'lmadi"));
    reader[method](file);
  });

async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const big = file.size > 2.5 * 1024 * 1024;
      return await createImageBitmap(file, big ? { resizeWidth: 1600, resizeQuality: 'medium' } : undefined);
    } catch {
      /* oddiy usul bilan urinamiz */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('decode'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function shrinkImage(file) {
  const src = await decodeImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(src.width, src.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(src.width * scale));
  canvas.height = Math.max(1, Math.round(src.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  src.close?.();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
  canvas.width = 0;
  canvas.height = 0;
  if (!blob) throw new Error('blob');
  return readAs(blob, 'readAsDataURL');
}

export async function prepareFile(file) {
  const name = file.name || 'fayl';
  const ext = name.split('.').pop().toLowerCase();
  const type = file.type || '';

  if (type.startsWith('image/') || IMAGE_EXT.includes(ext)) {
    try {
      const dataUrl = await shrinkImage(file);
      return { kind: 'file', name, mimeType: 'image/jpeg', data: dataUrl.split(',')[1], preview: dataUrl };
    } catch {
      throw new Error("Rasmni o'qib bo'lmadi. Boshqa rasm tanlang yoki ekran skrinshotini oling.");
    }
  }

  if (type === 'application/pdf' || ext === 'pdf') {
    if (file.size > MAX_PDF) throw new Error('PDF hajmi 3 MB dan oshmasligi kerak');
    const dataUrl = await readAs(file, 'readAsDataURL');
    return { kind: 'file', name, mimeType: 'application/pdf', data: dataUrl.split(',')[1] };
  }

  if (type === DOCX_TYPE || ext === 'docx') {
    if (file.size > MAX_DOCX) throw new Error('Word fayl hajmi 5 MB dan oshmasligi kerak');
    const mod = await import('mammoth/mammoth.browser.js');
    const mammoth = mod.default || mod;
    const { value } = await mammoth.extractRawText({ arrayBuffer: await readAs(file, 'readAsArrayBuffer') });
    if (!value.trim()) throw new Error('Word faylda matn topilmadi');
    return { kind: 'text', text: value };
  }

  if (ext === 'doc') throw new Error("Eski .doc formati qo'llab-quvvatlanmaydi. Faylni .docx yoki PDF qilib saqlang.");

  if (type === 'text/plain' || ext === 'txt') {
    if (file.size > MAX_TXT) throw new Error('Matn fayli juda katta');
    return { kind: 'text', text: await readAs(file, 'readAsText') };
  }

  throw new Error('Faqat rasm, PDF, Word (.docx) yoki .txt fayl mumkin');
}