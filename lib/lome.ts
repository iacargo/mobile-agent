import { daysSince } from "@/lib/format";
import { Groupage, publishedGroupages } from "@/lib/mock-groupage-data";

/** Where a groupage stands in the Lomé → Ouagadougou leg. */
export type LomeState = "attente" | "preparation" | "expedie";

export const lomeStateLabels: Record<LomeState, string> = {
  attente: "En attente d'expédition",
  preparation: "En préparation d'expédition",
  expedie: "Expédié vers Ouagadougou",
};

export const lomeStateColors: Record<LomeState, { text: string; bg: string }> = {
  attente: { text: "#B42318", bg: "#FEF3F2" },
  preparation: { text: "#B54708", bg: "#FFF6E5" },
  expedie: { text: "#067647", bg: "#ECFDF3" },
};

export interface LomeGroupage {
  groupage: Groupage;
  state: LomeState;
  arrivedAt: string;
  departedAt?: string;
  /** Days since the recorded arrival at Lomé (still waiting), or days spent at Lomé (shipped). */
  days: number;
}

/**
 * Groupages with a recorded arrival at Lomé. Durations are computed from the
 * recorded dates on every render, so they move with the business day. No
 * position or ETA is inferred.
 */
export function lomeGroupages(now: Date = new Date()): LomeGroupage[] {
  return publishedGroupages
    .filter((groupage): groupage is Groupage & { lomeArrivedAt: string } => Boolean(groupage.lomeArrivedAt))
    .map((groupage) => {
      const state: LomeState = groupage.lomeDepartedAt ? "expedie" : (groupage.lomeDispatch ?? "attente");
      const days = groupage.lomeDepartedAt
        ? daysSince(groupage.lomeArrivedAt, new Date(groupage.lomeDepartedAt))
        : daysSince(groupage.lomeArrivedAt, now);
      return { groupage, state, arrivedAt: groupage.lomeArrivedAt, departedAt: groupage.lomeDepartedAt, days };
    })
    .sort((a, b) => Date.parse(b.arrivedAt) - Date.parse(a.arrivedAt));
}
