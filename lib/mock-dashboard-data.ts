export type ColisStatus = "transit" | "livre" | "attente" | "retard";

export interface Colis {
  id: string;
  reference: string;
  client: string;
  status: ColisStatus;
  time: string;
}

export const recentColis: Colis[] = [
  { id: "1", reference: "#COL-4821", client: "Aminata Diallo", status: "transit", time: "Aujourd'hui, 14:20" },
  { id: "2", reference: "#COL-4798", client: "Moussa Traoré", status: "livre", time: "Hier, 09:10" },
  { id: "3", reference: "#COL-4756", client: "Fatou Camara", status: "retard", time: "Il y a 2 jours" },
  { id: "4", reference: "#COL-4790", client: "Ibrahim Koné", status: "attente", time: "Aujourd'hui, 08:00" },
];

export const colisStatusLabels: Record<ColisStatus, string> = {
  transit: "En transit",
  livre: "Livré",
  attente: "En attente",
  retard: "Retard",
};

export const allColis: Colis[] = [
  ...recentColis,
  { id: "5", reference: "#COL-4712", client: "Boutique Diallo", status: "livre", time: "Il y a 3 jours" },
  { id: "6", reference: "#COL-4688", client: "Sarl Traoré & Fils", status: "transit", time: "Il y a 4 jours" },
  { id: "7", reference: "#COL-4650", client: "Fatoumata Sow", status: "attente", time: "Il y a 5 jours" },
  { id: "8", reference: "#COL-4602", client: "Quincaillerie Sidibé", status: "livre", time: "Il y a 1 semaine" },
];

export interface ClientDebt {
  id: string;
  name: string;
  zone: string;
  amount: number;
  daysLate: number;
}

export const clientsToFollowUp: ClientDebt[] = [
  { id: "1", name: "Boutique Diallo", zone: "Marché Central", amount: 185000, daysLate: 12 },
  { id: "2", name: "Sarl Traoré & Fils", zone: "Zone Industrielle", amount: 92500, daysLate: 5 },
  { id: "3", name: "Fatoumata Sow", zone: "Quartier Lafiabougou", amount: 340000, daysLate: 21 },
];

export const allClientDebts: ClientDebt[] = [
  ...clientsToFollowUp,
  { id: "4", name: "Épicerie Koné", zone: "Hamdallaye", amount: 54000, daysLate: 2 },
  { id: "5", name: "Alimentation Cissé", zone: "Badalabougou", amount: 128000, daysLate: 8 },
  { id: "6", name: "Quincaillerie Sidibé", zone: "Sabalibougou", amount: 276000, daysLate: 17 },
];

export function formatAmount(amount: number) {
  return `${amount.toLocaleString("fr-FR")} F`;
}
