import { mockAnalyze } from "./mockAnalyzer";
import { normalizeResult } from "../utils/normalizeResult";
import { MAX_INPUT_CHARS } from "../utils/constants";
import { translate } from "../i18n";
import { API_ANALYZE } from "./api";

export class ApiError extends Error {
  constructor(code, data) {
    super(code);
    this.code = code;
    this.data = data;
  }
}

const KNOWN_CODES = ["login_required", "limit_reached", "file_too_large"];

export function getProvider() {
  return "backend";
}

export async function analyze(type, text, file = null, lang = "uz", token = null) {
  const input = text.trim().slice(0, MAX_INPUT_CHARS);

  try {
    const response = await fetch(API_ANALYZE, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        type,
        text: input,
        lang,
        file: file ? { mimeType: file.mimeType, data: file.data } : undefined,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      if (KNOWN_CODES.includes(data.code)) throw new ApiError(data.code, data);
      throw new Error(data.error || "Server error");
    }
    if (data.source !== "gemini") throw new Error("Gemini response not confirmed");

    return { ...normalizeResult(data, input), source: "gemini", usage: data.usage };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error("Backend xatosi:", error);

    // Rasm yoki fayl uchun demo tahlil yo'q, shuning uchun xatoni ko'rsatamiz
    if (file) throw new Error(translate(lang, "err.fileFail", { msg: error.message }));

    return {
      ...mockAnalyze(type, input),
      source: "mock",
      warning: translate(lang, "err.aiDown", { msg: error.message }),
    };
  }
}