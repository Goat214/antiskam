const IMAGES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PDF = 3 * 1024 * 1024;
const MAX_TXT = 200 * 1024;

const readAs = (file, method) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Faylni o'qib bo'lmadi"));
    reader[method](file);
  });

async function shrinkImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Rasmni ochib bo'lmadi"));
      el.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareFile(file) {
  if (IMAGES.includes(file.type)) {
    const dataUrl = await shrinkImage(file);
    return { kind: "file", name: file.name || "skrinshot", mimeType: "image/jpeg", data: dataUrl.split(",")[1], preview: dataUrl };
  }
  if (file.type === "application/pdf") {
    if (file.size > MAX_PDF) throw new Error("PDF hajmi 3 MB dan oshmasligi kerak");
    const dataUrl = await readAs(file, "readAsDataURL");
    return { kind: "file", name: file.name, mimeType: "application/pdf", data: dataUrl.split(",")[1] };
  }
  if (file.type === "text/plain" || /\.txt$/i.test(file.name)) {
    if (file.size > MAX_TXT) throw new Error("Matn fayli juda katta");
    return { kind: "text", text: await readAs(file, "readAsText") };
  }
  throw new Error("Faqat rasm (PNG, JPG, WebP), PDF yoki .txt fayl mumkin");
}