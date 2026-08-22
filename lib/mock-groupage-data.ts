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
  client: string;
  designation: string;
  quantity: number;
  volume: number;
}

const clientPool = [
  "Boutique Diallo",
  "Sarl Traoré & Fils",
  "Fatoumata Sow",
  "Ibrahim Koné",
  "Aminata Diallo",
  "Quincaillerie Sidibé",
  "Épicerie Koné",
  "Alimentation Cissé",
  "Moussa Traoré",
  "Fatou Camara",
  "Boutique Keita",
  "Pharmacie Coulibaly",
];

const designationPool = [
  "Cartons de vêtements",
  "Pièces détachées moto",
  "Électroménager",
  "Sacs de riz",
  "Matériel de construction",
  "Chaussures",
  "Cosmétiques",
  "Pièces automobiles",
  "Textiles",
  "Vaisselle",
  "Appareils électroniques",
  "Meubles",
  "Sacs de ciment",
  "Jouets",
  "Articles de bureau",
  "Produits d'hygiène",
  "Bidons d'huile",
  "Outillage",
  "Literie",
  "Ustensiles de cuisine",
];

function generateContainerItems(seed: number, count: number): ContainerItem[] {
  return Array.from({ length: count }, (_, i) => {
    const quantity = ((seed + i * 7) % 18) + 3;
    return {
      id: String(i + 1),
      client: clientPool[(seed + i) % clientPool.length],
      designation: designationPool[(seed * 3 + i * 2) % designationPool.length],
      quantity,
      volume: Math.round((quantity * 0.18 + ((seed + i * 3) % 7) * 0.1) * 100) / 100,
    };
  });
}

export const containerContents: Record<string, ContainerItem[]> = {
  "1": generateContainerItems(1, 24),
  "2": generateContainerItems(2, 31),
  "3": generateContainerItems(3, 27),
  "4": generateContainerItems(4, 35),
  "5": generateContainerItems(5, 22),
  "6": generateContainerItems(6, 29),
  "7": generateContainerItems(7, 26),
  "8": generateContainerItems(8, 38),
  "9": generateContainerItems(9, 23),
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
