export interface Client {
  id: string;
  name: string;
  phone: string;
  zone: string;
}

export const allClients: Client[] = [
  { id: "1", name: "Boutique Diallo", phone: "+223 70 12 34 56", zone: "Marché Central" },
  { id: "2", name: "Sarl Traoré & Fils", phone: "+223 71 23 45 67", zone: "Zone Industrielle" },
  { id: "3", name: "Fatoumata Sow", phone: "+223 72 34 56 78", zone: "Quartier Lafiabougou" },
  { id: "4", name: "Épicerie Koné", phone: "+223 73 45 67 89", zone: "Hamdallaye" },
  { id: "5", name: "Alimentation Cissé", phone: "+223 74 56 78 90", zone: "Badalabougou" },
  { id: "6", name: "Quincaillerie Sidibé", phone: "+223 75 67 89 01", zone: "Sabalibougou" },
  { id: "7", name: "Moussa Traoré", phone: "+223 76 78 90 12", zone: "Kalaban Coura" },
  { id: "8", name: "Fatou Camara", phone: "+223 77 89 01 23", zone: "Faladié" },
  { id: "9", name: "Boutique Keita", phone: "+223 78 90 12 34", zone: "Niaréla" },
  { id: "10", name: "Pharmacie Coulibaly", phone: "+223 79 01 23 45", zone: "Magnambougou" },
  { id: "11", name: "Ibrahim Koné", phone: "+223 60 11 22 33", zone: "Missira" },
  { id: "12", name: "Aminata Diallo", phone: "+223 61 22 33 44", zone: "Torokorobougou" },
];

export const myClientIds = ["1", "2", "3", "4", "5"];
