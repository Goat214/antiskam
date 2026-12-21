export function getRiskLevel(score) {
  if (score <= 30)
    return {
      key: "low",
      label: "Past xavf",
      text: "text-lab",
      bar: "bg-acid",
      badge: "bg-acid text-lab border border-lab",
    };
  if (score < 70)
    return {
      key: "medium",
      label: "O'rta xavf",
      text: "text-lab",
      bar: "bg-gold",
      badge: "bg-gold text-lab border border-lab",
    };
  return {
    key: "high",
    label: "Yuqori xavf",
    text: "text-vermilion",
    bar: "bg-vermilion",
    badge: "bg-vermilion text-paper-card border border-vermilion",
  };
}
