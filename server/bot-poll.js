// Lokal sinov uchun: webhook o'rniga Telegram'dan xabarlarni o'zi so'rab oladi.
// DIQQAT: bu skript webhook'ni o'chiradi. Faqat alohida TEST bot bilan ishlating
// yoki ishlab chiqarish webhook'ini keyin qayta o'rnating.
import dotenv from "dotenv";
import { handleUpdate, tg } from "./bot.js";

dotenv.config();
await tg("deleteWebhook", {});
console.log("Bot polling rejimida ishlayapti (to'xtatish: Ctrl+C)");

let offset = 0;
for (;;) {
  const data = await tg("getUpdates", { offset, timeout: 30, allowed_updates: ["message", "callback_query"] });
  for (const update of data.result || []) {
    offset = update.update_id + 1;
    try {
      await handleUpdate(update);
    } catch (error) {
      console.error("Xatolik:", error.message);
    }
  }
}