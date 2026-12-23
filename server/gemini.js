import mammoth from "mammoth";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt.js";

const MODEL = "gemini-3.5-flash-lite";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf", DOCX];
const LANGS = ["uz", "ru", "kg", "en"];
const MAX_TEXT = 12000;
const MAX_FILE_B64 = 4200000;

const fail = (status, error) => ({ status, body: { error } });

export async function analyzeRequest(body, key) {
  const { type, text = "", file } = body || {};
  const lang = LANGS.includes(body?.lang) ? body.lang : "uz";

  if (!["sms", "url", "contract"].includes(type)) return fail(400, "Invalid check type");
  if (typeof text !== "string" || text.length > MAX_TEXT) return fail(413, "Text is too long");

  if (file) {
    if (!FILE_TYPES.includes(file.mimeType) || typeof file.data !== "string") {
      return fail(400, "Unsupported file type");
    }
    if (file.data.length > MAX_FILE_B64) return fail(413, "File is too large");
  } else if (!text.trim()) {
    return fail(400, "No text to check");
  }

  if (!key) return fail(500, "Gemini API key not found on server");

  // Word fayl serverda matnga aylantiriladi, qolgan fayllar Gemini'ga to'g'ridan-to'g'ri yuboriladi
  let inputText = text;
  let inlineFile = file;
  if (file?.mimeType === DOCX) {
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(file.data, "base64") });
    inputText = value.trim().slice(0, MAX_TEXT);
    inlineFile = null;
    if (!inputText) return fail(422, "empty_docx");
  }

  const parts = [{ text: buildUserPrompt(type, inputText, Boolean(inlineFile), lang) }];
  if (inlineFile) parts.push({ inlineData: { mimeType: inlineFile.mimeType, data: inlineFile.data } });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(key)}`;
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts }],
    generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
  });

  let response;
  let data;
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload });
    data = await response.json();
    if (response.status !== 503) break;
    await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
  }

  if (!response.ok) {
    console.error("Gemini xatosi:", response.status, data.error?.message);
    return fail(502, "Gemini service error");
  }

  const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
  if (!raw) return fail(502, "Gemini returned an empty answer");

  const cleaned = raw.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Gemini JSON answer is invalid");

  return { status: 200, body: { ...JSON.parse(cleaned.slice(start, end + 1)), source: "gemini" } };
}