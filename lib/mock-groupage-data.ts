export interface Groupage {
  id: string;
  code: string;
  containerNumber: string;
  daysUntilArrival: number;
  currentStep: number;
  isStopped?: boolean;
}

export interface TimelineStep {
  key: string;
  label: string;
  icon: string;
}

export const timelineSteps: TimelineStep[] = [
  { key: "mer", label: "Mer", icon: "waves" },
  { key: "port", label: "Port", icon: "anchor" },
  { key: "entrepot-depart", label: "Entrepôt", icon: "warehouse" },
  { key: "ville-1", label: "Ville 1", icon: "city-variant-outline" },
  { key: "douane", label: "Douane", icon: "passport" },
  { key: "ville-2", label: "Ville 2", icon: "city-variant-outline" },
  { key: "frontiere", label: "Frontière", icon: "sign-direction" },
  { key: "ville-3", label: "Ville 3", icon: "city-variant-outline" },
  { key: "entrepot-arrivee", label: "Entrepôt", icon: "warehouse" },
];

export interface ContainerItem {
  id: string;
  description: string;
  client: string;
  quantity: number;
}

export const containerContents: Record<string, ContainerItem[]> = {
  "1": [
    { id: "1", description: "Cartons de vêtements", client: "Boutique Diallo", quantity: 12 },
    { id: "2", description: "Pièces détachées moto", client: "Sarl Traoré & Fils", quantity: 4 },
  ],
  "2": [
    { id: "1", description: "Électroménager", client: "Fatoumata Sow", quantity: 6 },
    { id: "2", description: "Sacs de riz", client: "Épicerie Koné", quantity: 30 },
  ],
  "3": [
    { id: "1", description: "Matériel de construction", client: "Quincaillerie Sidibé", quantity: 18 },
  ],
  "4": [
    { id: "1", description: "Chaussures", client: "Aminata Diallo", quantity: 22 },
    { id: "2", description: "Cosmétiques", client: "Alimentation Cissé", quantity: 9 },
  ],
  "5": [
    { id: "1", description: "Pièces automobiles", client: "Ibrahim Koné", quantity: 5 },
  ],
  "6": [
    { id: "1", description: "Textiles", client: "Boutique Diallo", quantity: 15 },
    { id: "2", description: "Vaisselle", client: "Sarl Traoré & Fils", quantity: 20 },
  ],
  "7": [
    { id: "1", description: "Appareils électroniques", client: "Fatoumata Sow", quantity: 8 },
  ],
  "8": [
    { id: "1", description: "Meubles", client: "Quincaillerie Sidibé", quantity: 3 },
    { id: "2", description: "Sacs de ciment", client: "Épicerie Koné", quantity: 40 },
  ],
  "9": [
    { id: "1", description: "Jouets", client: "Aminata Diallo", quantity: 25 },
  ],
};

export const groupages: Groupage[] = [
  { id: "1", code: "GRP20220001", containerNumber: "MSCU 4821760", daysUntilArrival: 3, currentStep: 6 },
  { id: "2", code: "GRP20220002", containerNumber: "TCLU 9057412", daysUntilArrival: 7, currentStep: 3, isStopped: true },
  { id: "3", code: "GRP20220003", containerNumber: "CMAU 2214983", daysUntilArrival: 1, currentStep: 8 },
  { id: "4", code: "GRP20220004", containerNumber: "OOLU 6603271", daysUntilArrival: 12, currentStep: 0 },
  { id: "5", code: "GRP20220005", containerNumber: "MAEU 3390548", daysUntilArrival: 5, currentStep: 5 },
  { id: "6", code: "GRP20220006", containerNumber: "HLXU 7749102", daysUntilArrival: 9, currentStep: 2, isStopped: true },
  { id: "7", code: "GRP20220007", containerNumber: "COSU 1128365", daysUntilArrival: 2, currentStep: 7 },
  { id: "8", code: "GRP20220008", containerNumber: "EGHU 5567234", daysUntilArrival: 15, currentStep: 0 },
  { id: "9", code: "GRP20220009", containerNumber: "PONU 8814709", daysUntilArrival: 4, currentStep: 6 },
];
