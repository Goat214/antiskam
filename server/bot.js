import { db, grantPlan, PLANS, PRICES } from "./quota.js";
import { LANG_BUTTONS, TEXTS, fmt } from "./botTexts.js";

const LOCALES = { uz: "uz-UZ", ru: "ru-RU", kg: "ky-KG", en: "en-GB" };
const adminId = () => String(process.env.ADMIN_TG_ID || "");
const site = () => (process.env.SITE_URL || "https://antiskam.vercel.app").replace(/\/$/, "");

export async function tg(method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!data.ok) console.error("Telegram xatosi:", method, data.description);
  return data;
}

const send = (chat_id, text, extra = {}) => tg("sendMessage", { chat_id, text, ...extra });
const t = (lang, key, vars) => fmt(TEXTS[lang]?.[key] ?? TEXTS.uz[key], vars);
const planVars = (lang, plan) => ({ plan: plan.toUpperCase(), price: PRICES[plan], cur: TEXTS[lang].cur, ...PLANS[plan] });

// Ma'lumotlar bazasi bilan ishlaydigan joylar bitta obyektda (sinash oson bo'lishi uchun)
const realStore = {
  async getUser(id) {
    const { data, error } = await db().from("bot_users").select("*").eq("tg_id", id).maybeSingle();
    if (error) throw error;
    return data;
  },
  async saveUser(id, patch) {
    const { error } = await db().from("bot_users").upsert({ tg_id: id, ...patch, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  async hasProfile(email) {
    const { data, error } = await db().from("profiles").select("user_id").eq("email", email).maybeSingle();
    if (error) throw error;
    return Boolean(data);
  },
  async createOrder(order) {
    await db().from("bot_orders").update({ status: "cancelled" }).eq("tg_id", order.tg_id).eq("status", "awaiting_receipt");
    const { data, error } = await db().from("bot_orders").insert(order).select().single();
    if (error) throw error;
    return data;
  },
  async markPending(id, fileId) {
    const { data, error } = await db().from("bot_orders").update({ status: "pending", receipt_file_id: fileId }).eq("id", id).eq("status", "awaiting_receipt").select().maybeSingle();
    if (error) throw error;
    return data;
  },
  async decide(id, status) {
    const { data, error } = await db().from("bot_orders").update({ status, decided_at: new Date().toISOString() }).eq("id", id).eq("status", "pending").select().maybeSingle();
    if (error) throw error;
    return data;
  },
  async revert(id) {
    await db().from("bot_orders").update({ status: "pending", decided_at: null }).eq("id", id);
  },
  grant: grantPlan,
};

let store = realStore;
export const _setStore = (s) => { store = s; };

const sendMenu = (chat, lang) =>
  send(chat, t(lang, "menu"), {
    reply_markup: {
      inline_keyboard: [["pro", "max"].map((p) => ({ text: fmt(TEXTS[lang].buttons[p], planVars(lang, p)), callback_data: `plan:${p}` }))],
    },
  });

async function askLang(chat, tgId, user) {
  await store.saveUser(tgId, { lang: user?.lang || "uz", state: "idle", order_id: null, plan: null });
  return send(chat, "Til / Язык / Тил / Language:", { reply_markup: { inline_keyboard: [LANG_BUTTONS] } });
}

async function onMessage(msg) {
  const chat = msg.chat.id;
  const tgId = msg.from.id;
  const text = (msg.text || "").trim();

  if (text === "/myid") return send(chat, `Telegram ID: ${tgId}`);

  const user = await store.getUser(tgId);
  if (!user || text.startsWith("/start")) return askLang(chat, tgId, user);

  const lang = user.lang || "uz";
  if (text === "/cancel") {
    await store.saveUser(tgId, { state: "idle", order_id: null, plan: null });
    return send(chat, t(lang, "cancelled"));
  }
  if (text === "/help") return send(chat, t(lang, "help"));
  if (user.state === "await_email" && ["pro", "max"].includes(user.plan)) return onEmail(chat, tgId, user, lang, text);
  if (user.state === "await_receipt") return onReceipt(msg, user, lang);
  return sendMenu(chat, lang);
}

async function onEmail(chat, tgId, user, lang, text) {
  const email = text.toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return send(chat, t(lang, "badEmail"));
  if (!(await store.hasProfile(email))) return send(chat, t(lang, "noAccount", { site: site() }));

  const order = await store.createOrder({ tg_id: tgId, email, plan: user.plan, amount: PRICES[user.plan], currency: PRICES.currency });
  await store.saveUser(tgId, { state: "await_receipt", order_id: order.id, email });
  const details = (process.env.PAY_DETAILS || "—").replace(/\\n/g, "\n");
  return send(chat, t(lang, "payInstr", { id: order.id, details, ...planVars(lang, user.plan) }));
}

async function onReceipt(msg, user, lang) {
  const chat = msg.chat.id;
  const doc = msg.document;
  const okDoc = doc && (doc.mime_type?.startsWith("image/") || doc.mime_type === "application/pdf");
  if (!msg.photo && !okDoc) return send(chat, t(lang, "needReceipt"));

  const fileId = msg.photo ? msg.photo[msg.photo.length - 1].file_id : doc.file_id;
  const order = await store.markPending(user.order_id, fileId);
  if (!order) {
    await store.saveUser(msg.from.id, { state: "idle", order_id: null });
    return sendMenu(chat, lang);
  }

  const who = msg.from.username ? `@${msg.from.username}` : msg.from.first_name || "—";
  await tg("copyMessage", {
    chat_id: adminId(),
    from_chat_id: chat,
    message_id: msg.message_id,
    caption: `🧾 Buyurtma #${order.id}\nTarif: ${order.plan.toUpperCase()}\nSumma: ${order.amount} ${order.currency}\nEmail: ${order.email}\nTelegram: ${who} (id ${order.tg_id})`,
    reply_markup: { inline_keyboard: [[{ text: "✅ Tasdiqlash", callback_data: `ok:${order.id}` }, { text: "❌ Rad etish", callback_data: `no:${order.id}` }]] },
  });
  await store.saveUser(msg.from.id, { state: "idle", order_id: null });
  return send(chat, t(lang, "receiptSaved"));
}

async function onCallback(cb) {
  const tgId = cb.from.id;
  const chat = cb.message.chat.id;
  const [action, value] = String(cb.data || "").split(":");
  await tg("answerCallbackQuery", { callback_query_id: cb.id });

  if (action === "ok" || action === "no") return onDecision(cb, action === "ok", Number(value));

  const user = await store.getUser(tgId);
  if (action === "lang" && TEXTS[value]) {
    await store.saveUser(tgId, { lang: value, state: "idle", order_id: null, plan: null });
    return sendMenu(chat, value);
  }
  if (action === "plan" && ["pro", "max"].includes(value) && user) {
    const lang = user.lang || "uz";
    await store.saveUser(tgId, { plan: value, state: "await_email" });
    return send(chat, `${t(lang, "plan", planVars(lang, value))}\n\n${t(lang, "askEmail")}`);
  }
}

async function onDecision(cb, approve, orderId) {
  if (String(cb.from.id) !== adminId()) return;
  const chat = cb.message.chat.id;
  const note = (text) => tg("editMessageCaption", {
    chat_id: chat, message_id: cb.message.message_id,
    caption: `${cb.message.caption || ""}\n\n${text}`, reply_markup: { inline_keyboard: [] },
  });

  const order = await store.decide(orderId, approve ? "approved" : "rejected");
  if (!order) return note("ℹ️ Bu buyurtma allaqachon ko'rib chiqilgan.");

  const user = await store.getUser(order.tg_id);
  const lang = user?.lang || "uz";

  if (!approve) {
    await send(order.tg_id, t(lang, "rejected"));
    return note("❌ RAD ETILDI");
  }

  let expires = null;
  try {
    expires = await store.grant(order.email, order.plan, 30, { provider: "bot", amount: order.amount, currency: order.currency, ref: `bot-${order.id}` });
  } catch (e) {
    console.error("Tarifni yoqishda xato:", e.message);
  }
  if (!expires) {
    await store.revert(order.id);
    return send(chat, `⚠️ #${order.id}: tarif yoqilmadi (${order.email} topilmadi yoki xato). Buyurtma kutish holatida qoldi, qayta urinib ko'ring.`);
  }

  await send(order.tg_id, t(lang, "approved", { plan: order.plan.toUpperCase(), date: new Date(expires).toLocaleDateString(LOCALES[lang]) }));
  return note(`✅ TASDIQLANDI (${order.plan.toUpperCase()}, ${new Date(expires).toLocaleDateString()} gacha)`);
}

export async function handleUpdate(update) {
  if (update.callback_query) return onCallback(update.callback_query);
  const msg = update.message;
  if (!msg || msg.chat.type !== "private") return undefined;
  return onMessage(msg);
}