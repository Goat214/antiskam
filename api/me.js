import { handleMe } from "../server/handlers.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
  try {
    const out = await handleMe(req.headers.authorization);
    return res.status(out.status).json(out.body);
  } catch (error) {
    console.error("Me xatosi:", error.message);
    return res.status(500).json({ error: "Server error" });
  }
}