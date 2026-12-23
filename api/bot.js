import { handleUpdate } from "../server/bot.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.headers["x-telegram-bot-api-secret-token"] !== secret) return res.status(401).end();

  try {
    await handleUpdate(req.body);
  } catch (error) {
    console.error("Bot xatosi:", error.message);
  }
  // Doim 200 qaytaramiz, aks holda Telegram bir xil xabarni qayta yuboraveradi
  return res.status(200).json({ ok: true });
}