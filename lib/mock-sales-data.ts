export type SaleStatus = "payee" | "attente";

export interface Sale {
  id: string;
  client: string;
  amount: number;
  date: string;
  status: SaleStatus;
}

export const sales: Sale[] = [
  { id: "1", client: "Boutique Diallo", amount: 125000, date: "22/08", status: "payee" },
  { id: "2", client: "Sarl Traoré & Fils", amount: 87500, date: "21/08", status: "payee" },
  { id: "3", client: "Fatoumata Sow", amount: 210000, date: "21/08", status: "attente" },
  { id: "4", client: "Ibrahim Koné", amount: 64000, date: "20/08", status: "payee" },
  { id: "5", client: "Aminata Diallo", amount: 158000, date: "19/08", status: "attente" },
  { id: "6", client: "Quincaillerie Sidibé", amount: 96000, date: "18/08", status: "payee" },
];

export const saleStatusLabels: Record<SaleStatus, string> = {
  payee: "Payée",
  attente: "En attente",
};
