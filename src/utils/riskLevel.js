export function getRiskLevel(score) {
  if (score <= 30) {
    return {
      key: 'low',
      label: 'Past xavf',
      text: 'text-green-700',
      bar: 'bg-green-500',
      box: 'border-green-200 bg-green-50',
      badge: 'bg-green-100 text-green-800',
    };
  }
  if (score < 70) {
    return {
      key: 'medium',
      label: "O'rta xavf",
      text: 'text-amber-700',
      bar: 'bg-amber-500',
      box: 'border-amber-200 bg-amber-50',
      badge: 'bg-amber-100 text-amber-800',
    };
  }
  return {
    key: 'high',
    label: 'Yuqori xavf',
    text: 'text-red-700',
    bar: 'bg-red-500',
    box: 'border-red-200 bg-red-50',
    badge: 'bg-red-100 text-red-800',
  };
}
