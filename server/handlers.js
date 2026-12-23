import { analyzeRequest } from "./gemini.js";
import { decide, getStatus, getUser, grantPlan, isAdmin, limitsEnforced, recordUsage } from "./quota.js";

function kindOf(body) {
  const file = body?.file;
  if (!file) return "text";
  return String(file.mimeType).startsWith("image/") ? "image" : "file";
}

export async function handleAnalyze(body, authHeader) {
  const kind = kindOf(body);
  let user = null;
  let plan = "free";

  if (limitsEnforced()) {
    user = await getUser(authHeader);
    if (!user) return { status: 401, body: { error: "login_required", code: "login_required" } };

    const status = await getStatus(user.id);
    const verdict = decide(status, kind);
    if (!verdict.ok) {
      return { status: 429, body: { error: verdict.code, code: verdict.code, group: verdict.group, status } };
    }

    const maxBase64 = Math.floor((status.limits.maxFileMB * 1024 * 1024 * 4) / 3);
    if (body?.file && String(body.file.data || "").length > maxBase64) {
      return { status: 413, body: { error: "file_too_large", code: "file_too_large", maxMB: status.limits.maxFileMB } };
    }
    plan = status.plan;
  }

  const out = await analyzeRequest(body, process.env.GEMINI_API_KEY);

  if (limitsEnforced() && out.status === 200) {
    await recordUsage(user.id, kind, plan);
    out.body.usage = await getStatus(user.id);
  }
  return out;
}

export async function handleMe(authHeader) {
  const user = await getUser(authHeader);
  if (!user) return { status: 401, body: { error: "login_required", code: "login_required" } };
  return { status: 200, body: { email: user.email, admin: isAdmin(user), status: await getStatus(user.id) } };
}

export async function handleAdminGrant(body, authHeader) {
  const user = await getUser(authHeader);
  if (!user || !isAdmin(user)) return { status: 403, body: { error: "forbidden" } };

  const email = String(body?.email || "").trim();
  const plan = String(body?.plan || "pro");
  const days = Number(body?.days) || 30;
  if (!email || !["pro", "max"].includes(plan) || days < 1 || days > 366) {
    return { status: 400, body: { error: "email, tarif yoki kun soni noto'g'ri" } };
  }

  const expiresAt = await grantPlan(email, plan, days, { provider: "manual" });
  if (!expiresAt) return { status: 404, body: { error: "user_not_found" } };
  return { status: 200, body: { email, plan, expiresAt } };
}