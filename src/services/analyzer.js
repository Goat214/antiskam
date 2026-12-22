import { mockAnalyze } from "./mockAnalyzer";
import { normalizeResult } from "../utils/normalizeResult";
import { MAX_INPUT_CHARS } from "../utils/constants";
import { translate } from "../i18n";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:3001/api/analyze" : "/api/analyze");

export function getProvider() {
  return "backend";
}

export async function analyze(type, text, file = null, lang = "uz") {
  const input = text.trim().slice(0, MAX_INPUT_CHARS);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        text: input,
        lang,
        file: file ? { mimeType: file.mimeType, data: file.data } : undefined,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Server error");
    if (data.source !== "gemini") throw new Error("Gemini response not confirmed");

    return { ...normalizeResult(data, input), source: "gemini" };
  } catch (error) {
    console.error("Backend xatosi:", error);

    // Rasm yoki PDF ni demo tahlil o'qiy olmaydi, shuning uchun xatoni ko'rsatamiz
    if (file) throw new Error(translate(lang, "err.fileFail", { msg: error.message }));

    return {
      ...mockAnalyze(type, input),
      source: "mock",
      warning: translate(lang, "err.aiDown", { msg: error.message }),
    };
  }
}