import { createClient } from "@supabase/supabase-js";

// Tariflar. Bepul: matn har 24 soatda tiklanadi, rasm va fayl bir martalik (qayta tiklanmaydi).
// Pro va Max: hammasi 30 kunlik davr uchun.
export const PLANS = {
  free: { text: 2, image: 1, file: 1, maxFileMB: 3 },
  pro: { text: 200, image: 30, file: 20, maxFileMB: 3 },
  max: { text: 300, image: 50, file: 30, maxFileMB: 3 },
};

// Narxlar (Telegram bot shu narxlarni ko'rsatadi)
export const PRICES = { pro: 149, max: 299, currency: "KGS" };
const DAY = 86400000;
export const limitsEnforced = () => process.env.ENFORCE_LIMITS === "true";

export function decide(status, kind) {
  return status.used[kind] >= status.limits[kind]
    ? { ok: false, code: "limit_reached", group: kind }
    : { ok: true };
}

let admin;
export function db() {
  if (!admin) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("SUPABASE_URL yoki SUPABASE_SERVICE_ROLE_KEY topilmadi");
    admin = createClient(url, key, { auth: { persistSession: false } });
  }
  return admin;
}

export async function getUser(authHeader) {
  const token = (authHeader || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const { data, error } = await db().auth.getUser(token);
  return error ? null : data.user;
}

async function getSubscription(userId) {
  const { data, error } = await db().from("subscriptions").select("plan, period_start, expires_at").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data && new Date(data.expires_at) > new Date() ? data : null;
}

function countByKind(rows) {
  const used = { text: 0, image: 0, file: 0 };
  for (const row of rows) used[row.kind] += 1;
  return used;
}

export async function getStatus(userId) {
  const sub = await getSubscription(userId);

  if (sub) {
    const { data, error } = await db().from("usage_log").select("kind").eq("user_id", userId).neq("plan", "free").gte("created_at", sub.period_start);
    if (error) throw error;
    return { plan: sub.plan, expiresAt: sub.expires_at, used: countByKind(data), limits: PLANS[sub.plan] };
  }

  // Bepul: matn — oxirgi 24 soat, rasm va fayl — butun vaqt davomida
  const since = new Date(Date.now() - DAY).toISOString();
  const [textRes, mediaRes] = await Promise.all([
    db().from("usage_log").select("kind, created_at").eq("user_id", userId).eq("plan", "free").eq("kind", "text").gte("created_at", since).order("created_at", { ascending: true }),
    db().from("usage_log").select("kind").eq("user_id", userId).eq("plan", "free").in("kind", ["image", "file"]),
  ]);
  if (textRes.error) throw textRes.error;
  if (mediaRes.error) throw mediaRes.error;

  const used = countByKind([...textRes.data, ...mediaRes.data]);
  const resetsAt = textRes.data.length ? new Date(new Date(textRes.data[0].created_at).getTime() + DAY).toISOString() : null;
  return { plan: "free", resetsAt, used, limits: PLANS.free };
}

export async function recordUsage(userId, kind, plan) {
  const { error } = await db().from("usage_log").insert({ user_id: userId, kind, plan });
  if (error) throw error;
}

export function isAdmin(user) {
  const list = (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return Boolean(user?.email) && list.includes(user.email.toLowerCase());
}

// To'lov tasdiqlangach (qo'lda, bot yoki to'lov tizimi orqali) shu funksiya chaqiriladi
export async function grantPlan(email, plan, days = 30, order = {}) {
  if (!["pro", "max"].includes(plan)) throw new Error("plan noto'g'ri");

  const { data: profile, error: e1 } = await db().from("profiles").select("user_id").eq("email", email.trim().toLowerCase()).maybeSingle();
  if (e1) throw e1;
  if (!profile) return null;

  const now = new Date();
  const current = await getSubscription(profile.user_id);
  const extend = current && current.plan === plan; // bir xil tarif: muddat qo'shiladi, boshqasi: yangidan boshlanadi
  const expires = new Date((extend ? new Date(current.expires_at) : now).getTime() + days * DAY);

  const { error: e2 } = await db().from("subscriptions").upsert({
    user_id: profile.user_id,
    plan,
    period_start: now.toISOString(),
    expires_at: expires.toISOString(),
    updated_at: now.toISOString(),
  });
  if (e2) throw e2;

  const { error: e3 } = await db().from("orders").insert({
    user_id: profile.user_id,
    plan,
    days,
    provider: order.provider || "manual",
    amount: order.amount ?? null,
    currency: order.currency ?? null,
    provider_ref: order.ref ?? null,
    status: "paid",
    paid_at: now.toISOString(),
  });
  if (e3) throw e3;

  return expires.toISOString();
}