export const statusColors = {
  transit: { text: "#B54708", bg: "#FFF6E5" },
  livre: { text: "#067647", bg: "#ECFDF3" },
  attente: { text: "#475467", bg: "#F2F4F7" },
  retard: { text: "#B42318", bg: "#FEF3F2" },
} as const;

export const saleStatusColors = {
  payee: { text: "#067647", bg: "#ECFDF3" },
  attente: { text: "#475467", bg: "#F2F4F7" },
} as const;

export const debtSeverityColors = {
  recent: { text: "#475467", bg: "#F2F4F7" },
  warning: { text: "#B54708", bg: "#FFF6E5" },
  urgent: { text: "#B42318", bg: "#FEF3F2" },
} as const;

export function debtSeverity(daysLate: number): keyof typeof debtSeverityColors {
  if (daysLate >= 15) return "urgent";
  if (daysLate >= 6) return "warning";
  return "recent";
}
