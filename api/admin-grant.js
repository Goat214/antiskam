import { handleAdminGrant } from "../server/handlers.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const out = await handleAdminGrant(req.body, req.headers.authorization);
    return res.status(out.status).json(out.body);
  } catch (error) {
    console.error("Admin xatosi:", error.message);
    return res.status(500).json({ error: "Server error" });
  }
}