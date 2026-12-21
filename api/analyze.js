import { analyzeRequest } from "../server/gemini.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Faqat POST" });

  try {
    const out = await analyzeRequest(req.body, process.env.GEMINI_API_KEY);
    return res.status(out.status).json(out.body);
  } catch (error) {
    console.error("Analyze xatosi:", error.message);
    return res.status(500).json({ error: "Tahlilni bajarishda xatolik yuz berdi" });
  }
}