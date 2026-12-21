import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { analyzeRequest } from "./gemini.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const GEMINI_KEY = process.env.GEMINI_API_KEY;

app.use(cors());
app.use(express.json({ limit: "6mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Antiskam backend ishlayapti" });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const out = await analyzeRequest(req.body, GEMINI_KEY);
    res.status(out.status).json(out.body);
  } catch (error) {
    console.error("Analyze xatosi:", error.message);
    res.status(500).json({ error: "Tahlilni bajarishda xatolik yuz berdi" });
  }
});

app.listen(PORT, () => {
  console.log(`Antiskam backend: http://localhost:${PORT}`);
});