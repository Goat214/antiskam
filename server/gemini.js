import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt.js";

const MODEL = "gemini-3.5-flash-lite";
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_TEXT = 12000;
const MAX_FILE_B64 = 4200000;

const fail = (status, error) => ({ status, body: { error } });

export async function analyzeRequest(body, key) {
  const { type, text = "", file } = body || {};

  if (!["sms", "url", "contract"].includes(type))
    return fail(400, "Tekshiruv turi noto'g'ri");
  if (typeof text !== "string" || text.length > MAX_TEXT)
    return fail(413, "Matn juda uzun");

  if (file) {
    if (!FILE_TYPES.includes(file.mimeType) || typeof file.data !== "string") {
      return fail(400, "Fayl turi qo'llab-quvvatlanmaydi");
    }
    if (file.data.length > MAX_FILE_B64) return fail(413, "Fayl juda katta");
  } else if (!text.trim()) {
    return fail(400, "Tekshiriladigan matn kiritilmagan");
  }

  if (!key) return fail(500, "Gemini API kaliti serverda topilmadi");

  const parts = [{ text: buildUserPrompt(type, text, Boolean(file)) }];
  if (file)
    parts.push({ inlineData: { mimeType: file.mimeType, data: file.data } });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(
    key
  )}`;
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  });

  let response;
  let data;
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
    data = await response.json();
    if (response.status !== 503) break;
    await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
  }
  if (!response.ok) {
    console.error("Gemini xatosi:", response.status, data.error?.message);
    return fail(502, "Gemini xizmatida xatolik yuz berdi");
  }

  const raw = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("");
  if (!raw) return fail(502, "Gemini bo'sh javob qaytardi");

  const cleaned = raw.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1)
    throw new Error("Gemini JSON javobi noto'g'ri");

  return {
    status: 200,
    body: { ...JSON.parse(cleaned.slice(start, end + 1)), source: "gemini" },
  };
}
