const analyzeUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:3001/api/analyze" : "/api/analyze");

export const API_ANALYZE = analyzeUrl;
export const API_ME = analyzeUrl.replace(/analyze$/, "me");
export const API_ADMIN_GRANT = analyzeUrl.replace(/analyze$/, "admin-grant");   