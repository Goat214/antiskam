import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { handleAdminGrant, handleAnalyze, handleMe } from "./handlers.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "6mb" }));

const route = (fn) => async (req, res) => {
  try {
    const out = await fn(req);
    res.status(out.status).json(out.body);
  } catch (error) {
    console.error("Xatolik:", error.message);
    res.status(500).json({ error: "Server error" });
  }
};

app.get("/api/health", (req, res) => res.json({ status: "ok", message: "Antiskam backend ishlayapti" }));
app.post("/api/analyze", route((req) => handleAnalyze(req.body, req.headers.authorization)));
app.get("/api/me", route((req) => handleMe(req.headers.authorization)));
app.post("/api/admin-grant", route((req) => handleAdminGrant(req.body, req.headers.authorization)));

app.listen(PORT, () => {
  console.log(`Antiskam backend: http://localhost:${PORT}`);
});