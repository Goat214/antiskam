
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-3.5-flash-lite";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Antiskam backend ishlayapti",
  });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { type, text } = req.body;

    if (!["sms", "url", "contract"].includes(type)) {
      return res.status(400).json({
        error: "Tekshiruv turi noto'g'ri",
      });
    }

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        error: "Tekshiriladigan matn kiritilmagan",
      });
    }

    if (text.length > 20000) {
      return res.status(413).json({
        error: "Matn juda uzun",
      });
    }

    if (!GEMINI_KEY) {
      return res.status(500).json({
        error: "Gemini API kaliti serverda topilmadi",
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(GEMINI_KEY)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: buildUserPrompt(type, text) }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini xatosi:", data.error?.message);

      return res.status(502).json({
        error: "Gemini xizmatida xatolik yuz berdi",
      });
    }

    const raw = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("");

    if (!raw) {
      return res.status(502).json({
        error: "Gemini bo'sh javob qaytardi",
      });
    }

    const cleaned = raw
      .replace(/```json|```/gi, "")
      .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      throw new Error("Gemini JSON javobi noto'g'ri");
    }

    const result = JSON.parse(
      cleaned.slice(start, end + 1)
    );

    res.json({
      ...result,
      source: "gemini",
    });
  } catch (error) {
    console.error("Analyze xatosi:", error.message);

    res.status(500).json({
      error: "Tahlilni bajarishda xatolik yuz berdi",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Antiskam backend: http://localhost:${PORT}`);
});
