export type SaleStatus = "payee" | "attente";

export interface Sale {
  id: string;
  client: string;
  amount: number;
  date: string;
  status: SaleStatus;
  /** Sales agent the cash desk attributed the validated sale to. */
  commercialId: string;
}

export const sales: Sale[] = [
  { id: "1", client: "Boutique Diallo", amount: 125000, date: "22/08", status: "payee", commercialId: "CID-004821" },
  { id: "2", client: "Sarl Traoré & Fils", amount: 87500, date: "21/08", status: "payee", commercialId: "CID-004821" },
  { id: "3", client: "Fatoumata Sow", amount: 210000, date: "21/08", status: "attente", commercialId: "CID-004821" },
  { id: "4", client: "Ibrahim Koné", amount: 64000, date: "20/08", status: "payee", commercialId: "CID-004821" },
  { id: "5", client: "Aminata Diallo", amount: 158000, date: "19/08", status: "attente", commercialId: "CID-004821" },
  { id: "6", client: "Quincaillerie Sidibé", amount: 96000, date: "18/08", status: "payee", commercialId: "CID-004821" },
  // Attributed to another sales agent: never shown in this agent's sales.
  { id: "7", client: "Boutique Keita", amount: 143000, date: "18/08", status: "payee", commercialId: "CID-007310" },
];

/** Sales validated by the cash desk for one sales agent (ICMA-7). */
export function salesOf(commercialId: string) {
  return sales.filter((sale) => sale.commercialId === commercialId);
}

export const saleStatusLabels: Record<SaleStatus, string> = {
  payee: "Payée",
  attente: "En attente",
};
