
export function normalizeResult(r, originalText = "") {
  const score = Math.max(
    0,
    Math.min(100, Math.round(Number(r?.risk_score) || 0))
  );

  const arr = (v) => (Array.isArray(v) ? v : []);

  // Iqtibos asl matnda mavjudligini tekshirish
  const verifyQuote = (value) => {
    const quote = String(value || "").trim();

    return {
      quote,
      verified: quote.length > 0 && originalText.includes(quote),
    };
  };

  // Foydalanuvchi qanday majburiyat olayotganini tushuntirish
  const obligations = arr(r?.obligations)
    .slice(0, 20)
    .map((item) => {
      const evidence = verifyQuote(item?.quote);

      return {
        title: String(item?.title || "Majburiyat"),
        quote: evidence.quote,
        verified: evidence.verified,
        explanation: String(item?.explanation || ""),
      };
    });

  // Moliyaviy oqibatlar
  const financialImpacts = arr(r?.financial_impacts)
    .slice(0, 20)
    .map((item) => {
      const evidence = verifyQuote(item?.quote);

      return {
        title: String(item?.title || "Moliyaviy shart"),
        quote: evidence.quote,
        verified: evidence.verified,
        calculation: String(item?.calculation || ""),
        explanation: String(item?.explanation || ""),
      };
    });

  // Aniqlangan xavflar
  const redFlags = arr(r?.red_flags)
    .slice(0, 20)
    .map((item) => {
      const evidence = verifyQuote(item?.quote);

      return {
        title: String(item?.title || "Xavf belgisi"),
        quote: evidence.quote,
        verified: evidence.verified,
        explanation: String(item?.explanation || ""),
        severity: ["low", "medium", "high"].includes(item?.severity)
          ? item.severity
          : "medium",
      };
    });

  return {
    risk_score: score,
    summary: String(r?.summary || "Xulosa mavjud emas."),

    obligations,
    financial_impacts: financialImpacts,
    red_flags: redFlags,

    missing_information: arr(r?.missing_information)
      .slice(0, 20)
      .map(String),

    advice: String(r?.advice || ""),

    questions_to_ask: arr(r?.questions_to_ask)
      .slice(0, 10)
      .map(String),
  };
}
