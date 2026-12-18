import { daysSince } from "@/lib/format";
import { Groupage, groupagesForSite } from "@/lib/mock-groupage-data";
import { findPort, findSite, Port, UnloadingSite } from "@/lib/mock-sites-data";

/** Where a groupage stands in the port → unloading site leg (ICMA-34, ICMA-42). */
export type TransitState = "attente" | "preparation" | "expedie";

export function transitStateLabel(state: TransitState, site: UnloadingSite): string {
  switch (state) {
    case "attente":
      return "En attente au port";
    case "preparation":
      return "En préparation d'expédition";
    case "expedie":
      return `Expédié vers ${site.name}`;
  }
}

export const transitStateColors: Record<TransitState, { text: string; bg: string }> = {
  attente: { text: "#B42318", bg: "#FEF3F2" },
  preparation: { text: "#B54708", bg: "#FFF6E5" },
  expedie: { text: "#067647", bg: "#ECFDF3" },
};

export interface TransitGroupage {
  groupage: Groupage;
  port: Port;
  site: UnloadingSite;
  state: TransitState;
  arrivedAt: string;
  departedAt?: string;
  /** Days since the recorded port arrival (still waiting), or days spent at the port (shipped). */
  days: number;
}

/**
 * Groupages of the agent's unloading site with a recorded arrival at their port.
 * Durations are computed from the recorded dates on every render, so they move
 * with the business day. No position or ETA is inferred.
 */
export function transitGroupages(siteId: string, now: Date = new Date()): TransitGroupage[] {
  return groupagesForSite(siteId)
    .filter((groupage): groupage is Groupage & { portArrivedAt: string } => Boolean(groupage.portArrivedAt))
    .map((groupage) => {
      const state: TransitState = groupage.portDepartedAt ? "expedie" : (groupage.portDispatch ?? "attente");
      const days = groupage.portDepartedAt
        ? daysSince(groupage.portArrivedAt, new Date(groupage.portDepartedAt))
        : daysSince(groupage.portArrivedAt, now);
      return {
        groupage,
        port: findPort(groupage.arrivalPortId),
        site: findSite(groupage.destinationSiteId),
        state,
        arrivedAt: groupage.portArrivedAt,
        departedAt: groupage.portDepartedAt,
        days,
      };
    })
    .sort((a, b) => Date.parse(b.arrivedAt) - Date.parse(a.arrivedAt));
}
