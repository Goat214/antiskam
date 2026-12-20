import { SYSTEM_PROMPT, buildUserPrompt } from "../server/prompt.js";

const MODEL = "gemini-3.5-flash-lite";

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Faqat POST" });

  try {
    const { type, text } = req.body || {};
    if (!["sms", "url", "contract"].includes(type))
      return res.status(400).json({ error: "Tekshiruv turi noto'g'ri" });
    if (typeof text !== "string" || !text.trim())
      return res
        .status(400)
        .json({ error: "Tekshiriladigan matn kiritilmagan" });
    if (text.length > 12000)
      return res.status(413).json({ error: "Matn juda uzun" });

    const key = process.env.GEMINI_API_KEY;
    if (!key)
      return res
        .status(500)
        .json({ error: "Gemini API kaliti serverda topilmadi" });

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(
        key
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [
            { role: "user", parts: [{ text: buildUserPrompt(type, text) }] },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      }
    );
    const data = await r.json();
    if (!r.ok)
      return res
        .status(502)
        .json({ error: "Gemini xizmatida xatolik yuz berdi" });

    const raw = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("");
    if (!raw)
      return res.status(502).json({ error: "Gemini bo'sh javob qaytardi" });

    const cleaned = raw.replace(/```json|```/gi, "").trim();
    const result = JSON.parse(
      cleaned.slice(cleaned.indexOf("{"), cleaned.lastIndexOf("}") + 1)
    );
    return res.json({ ...result, source: "gemini" });
  } catch (e) {
    return res
      .status(500)
      .json({ error: "Tahlilni bajarishda xatolik yuz berdi" });
  }
}
