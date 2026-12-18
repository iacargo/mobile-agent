import { allClients } from "@/lib/mock-clients-data";
import { daysAgo } from "@/lib/format";
import { containerContents, Groupage, groupageState, publishedGroupages } from "@/lib/mock-groupage-data";
import { findPort, findSite } from "@/lib/mock-sites-data";

/** Mock tariff: price per m³, as the cash desk would compute it. To be replaced by the cash desk API. */
export const TARIF_PAR_M3 = 250_000;

export interface Parcel {
  id: string;
  code: string;
  baleNumber: string;
  clientId: string;
  clientName: string;
  groupageId: string;
  groupageCode: string;
  designation: string;
  quantity: number;
  volume: number;
  price: number;
}

/**
 * Logistic status of a parcel. Unloading (decharge) and physical exit (sorti)
 * are distinct steps: an unloaded parcel is still in the warehouse.
 */
export type ParcelStatus = "mer" | "port" | "en_route" | "arrive" | "decharge" | "sorti";

/** Status label; the port and site come from the parcel's groupage (ICMA-42). */
export function parcelStatusLabel(status: ParcelStatus, groupage: Groupage | undefined): string {
  switch (status) {
    case "mer":
      return "En mer";
    case "port":
      return `Au port de ${findPort(groupage?.arrivalPortId).name}`;
    case "en_route":
      return `En route vers ${findSite(groupage?.destinationSiteId).name}`;
    case "arrive":
      return "Arrivé · non déchargé";
    case "decharge":
      return "Déchargé · non sorti";
    case "sorti":
      return "Sorti";
  }
}

export const parcelStatusColors: Record<ParcelStatus, { text: string; bg: string }> = {
  mer: { text: "#175CD3", bg: "#EFF8FF" },
  port: { text: "#6941C6", bg: "#F4F3FF" },
  en_route: { text: "#B54708", bg: "#FFF6E5" },
  arrive: { text: "#475467", bg: "#F2F4F7" },
  decharge: { text: "#0F6B64", bg: "#E6F4F2" },
  sorti: { text: "#067647", bg: "#ECFDF3" },
};

/** Grouping used on the client sheet (ICMA-14). */
export type ParcelCategory = "acheminement" | "non_sorti" | "sorti";

export const parcelCategoryLabels: Record<ParcelCategory, string> = {
  acheminement: "En acheminement",
  non_sorti: "Non sortis",
  sorti: "Sortis",
};

export function parcelCategory(status: ParcelStatus): ParcelCategory {
  if (status === "sorti") return "sorti";
  if (status === "decharge") return "non_sorti";
  return "acheminement";
}

export interface ParcelExit {
  at: string;
  by: string;
}

function clientIdByName(name: string) {
  return allClients.find((client) => client.name === name)?.id ?? "";
}

export const parcels: Parcel[] = publishedGroupages.flatMap((groupage) =>
  (containerContents[groupage.id] ?? []).map((item, index) => ({
    id: `${groupage.id}-${item.id}`,
    code: `COL-${groupage.id.padStart(2, "0")}${String(index + 1).padStart(3, "0")}`,
    baleNumber: `B${groupage.id.padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`,
    clientId: clientIdByName(item.client),
    clientName: item.client,
    groupageId: groupage.id,
    groupageCode: groupage.code,
    designation: item.designation,
    quantity: item.quantity,
    volume: item.volume,
    price: Math.round((item.volume * TARIF_PAR_M3) / 500) * 500,
  }))
);

/** Exits already recorded in the back-office for the unloaded groupages. */
export const initialParcelExits: Record<string, ParcelExit> = Object.fromEntries(
  parcels
    .filter((parcel) => parcel.groupageId === "11" || parcel.groupageId === "12")
    .filter((_, index) => index % 3 === 0)
    .map((parcel, index) => [parcel.id, { at: daysAgo(index % 10, 10), by: "Back-office" }])
);

export function parcelStatus(
  parcel: Parcel,
  groupage: Groupage | undefined,
  exits: Record<string, ParcelExit>,
  closedUnloadingIds: string[]
): ParcelStatus {
  if (exits[parcel.id]) return "sorti";
  if (!groupage) return "mer";
  const state = groupageState(groupage, closedUnloadingIds);
  if (state === "decharge") return "decharge";
  if (state === "non_decharge") return "arrive";
  if (groupage.portDepartedAt) return "en_route";
  if (groupage.portArrivedAt) return "port";
  return "mer";
}
