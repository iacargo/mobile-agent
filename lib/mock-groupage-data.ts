import { daysAgo } from "@/lib/format";

export interface Groupage {
  id: string;
  code: string;
  containerNumber: string;
  daysUntilArrival: number;
  currentStep: number;
  isStopped?: boolean;
  /** Loading date at origin. */
  loadedAt: string;
  /** When the groupage becomes visible on mobile (weekly Monday batch, ICMA-18). null = not published yet. */
  publishedAt: string | null;
  /** Sea port where the container is landed (ICMA-42). */
  arrivalPortId: string;
  /** Unloading site the container is heading to (ICMA-42). */
  destinationSiteId: string;
  /** Arrival recorded at the port. */
  portArrivedAt?: string;
  /** Departure from the port towards the destination site. */
  portDepartedAt?: string;
  /** While at the port: waiting, or being prepared for dispatch. */
  portDispatch?: "attente" | "preparation";
  /** Unloading closed in the back-office before this app. */
  unloaded?: boolean;
}

/** Logistic state used by the Groupage screen (ICMA-12). */
export type GroupageState = "acheminement" | "non_decharge" | "decharge";

export const groupageStateLabels: Record<GroupageState, string> = {
  acheminement: "En cours d'acheminement",
  non_decharge: "Non encore déchargé",
  decharge: "Déchargé",
};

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

const LAST_STEP = 8;

export const groupages: Groupage[] = [
  { id: "1", code: "GRP20220001", containerNumber: "MSCU 4821760", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 3, currentStep: 6, loadedAt: daysAgo(40), publishedAt: daysAgo(36), portArrivedAt: daysAgo(9), portDepartedAt: daysAgo(6) },
  { id: "2", code: "GRP20220002", containerNumber: "TCLU 9057412", arrivalPortId: "tema", destinationSiteId: "ouagadougou", daysUntilArrival: 7, currentStep: 3, isStopped: true, loadedAt: daysAgo(42), publishedAt: daysAgo(36), portArrivedAt: daysAgo(12), portDepartedAt: daysAgo(4) },
  { id: "3", code: "GRP20220003", containerNumber: "CMAU 2214983", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 0, currentStep: LAST_STEP, loadedAt: daysAgo(50), publishedAt: daysAgo(43), portArrivedAt: daysAgo(20), portDepartedAt: daysAgo(15) },
  { id: "4", code: "GRP20220004", containerNumber: "OOLU 6603271", arrivalPortId: "abidjan", destinationSiteId: "bobo", daysUntilArrival: 12, currentStep: 0, loadedAt: daysAgo(15), publishedAt: daysAgo(8) },
  { id: "5", code: "GRP20220005", containerNumber: "MAEU 3390548", arrivalPortId: "lome", destinationSiteId: "bobo", daysUntilArrival: 5, currentStep: 5, loadedAt: daysAgo(38), publishedAt: daysAgo(36), portArrivedAt: daysAgo(10), portDepartedAt: daysAgo(5) },
  { id: "6", code: "GRP20220006", containerNumber: "HLXU 7749102", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 9, currentStep: 2, isStopped: true, loadedAt: daysAgo(30), publishedAt: daysAgo(29), portArrivedAt: daysAgo(6), portDispatch: "preparation" },
  { id: "7", code: "GRP20220007", containerNumber: "COSU 1128365", arrivalPortId: "cotonou", destinationSiteId: "niamey", daysUntilArrival: 2, currentStep: 7, loadedAt: daysAgo(45), publishedAt: daysAgo(43), portArrivedAt: daysAgo(14), portDepartedAt: daysAgo(9) },
  { id: "8", code: "GRP20220008", containerNumber: "EGHU 5567234", arrivalPortId: "tema", destinationSiteId: "bamako", daysUntilArrival: 15, currentStep: 0, loadedAt: daysAgo(10), publishedAt: daysAgo(8) },
  { id: "9", code: "GRP20220009", containerNumber: "PONU 8814709", arrivalPortId: "abidjan", destinationSiteId: "bamako", daysUntilArrival: 4, currentStep: 6, loadedAt: daysAgo(41), publishedAt: daysAgo(36), portArrivedAt: daysAgo(11), portDepartedAt: daysAgo(7) },
  { id: "10", code: "GRP20220010", containerNumber: "MSCU 7301845", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 10, currentStep: 1, loadedAt: daysAgo(25), publishedAt: daysAgo(22), portArrivedAt: daysAgo(0), portDispatch: "attente" },
  { id: "11", code: "GRP20220011", containerNumber: "TGHU 5520417", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 0, currentStep: LAST_STEP, unloaded: true, loadedAt: daysAgo(60), publishedAt: daysAgo(57), portArrivedAt: daysAgo(28), portDepartedAt: daysAgo(22) },
  { id: "12", code: "GRP20220012", containerNumber: "SEGU 1094476", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 0, currentStep: LAST_STEP, unloaded: true, loadedAt: daysAgo(55), publishedAt: daysAgo(50), portArrivedAt: daysAgo(25), portDepartedAt: daysAgo(19) },
  { id: "13", code: "GRP20220013", containerNumber: "CAIU 8817520", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 0, currentStep: LAST_STEP, loadedAt: daysAgo(48), publishedAt: daysAgo(43), portArrivedAt: daysAgo(18), portDepartedAt: daysAgo(13) },
  // Loaded this week: stays invisible on mobile until next Monday's publication (ICMA-18).
  { id: "14", code: "GRP20220014", containerNumber: "FCIU 3365098", arrivalPortId: "lome", destinationSiteId: "ouagadougou", daysUntilArrival: 30, currentStep: 0, loadedAt: daysAgo(1), publishedAt: null },
];

for (const id of ["10", "11", "12", "13", "14"]) {
  containerContents[id] = generateContainerItems(Number(id), 18 + Number(id));
}

/** Only published groupages may be exposed by any mobile list, search or detail (ICMA-18). */
export function isPublished(groupage: Groupage, now: Date = new Date()) {
  return groupage.publishedAt !== null && Date.parse(groupage.publishedAt) <= now.getTime();
}

export const publishedGroupages = groupages.filter((groupage) => isPublished(groupage));

/**
 * @param closedUnloadingIds groupages whose unloading was closed in this app.
 */
export function groupageState(groupage: Groupage, closedUnloadingIds: string[] = []): GroupageState {
  if (groupage.unloaded || closedUnloadingIds.includes(groupage.id)) return "decharge";
  if (groupage.currentStep >= LAST_STEP) return "non_decharge";
  return "acheminement";
}

/** Published groupages heading to an agent's unloading site (ICMA-42). */
export function groupagesForSite(siteId: string) {
  return publishedGroupages.filter((groupage) => groupage.destinationSiteId === siteId);
}

export function findGroupage(id: string) {
  return publishedGroupages.find((groupage) => groupage.id === id);
}
