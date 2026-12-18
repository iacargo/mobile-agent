import { businessDayKey } from "@/lib/format";
import { groupagesForSite, groupageState } from "@/lib/mock-groupage-data";
import { parcels } from "@/lib/mock-parcels-data";
import {
  FinalLineState,
  receivedQty,
  UnloadingLine,
  UnloadingSession,
} from "@/store/slices/unloading-slice";

/**
 * Containers of the agent's unloading site that arrived and are not unloaded
 * yet, plus those with a session in this app (ICMA-42).
 */
export function eligibleContainers(sessions: Record<string, UnloadingSession>, siteId: string) {
  return groupagesForSite(siteId).filter(
    (groupage) => sessions[groupage.id] !== undefined || groupageState(groupage) === "non_decharge"
  );
}

/** Packing list of a container, as downloaded when the session starts (ICMA-30). */
export function packingList(groupageId: string): UnloadingLine[] {
  return parcels
    .filter((parcel) => parcel.groupageId === groupageId)
    .map((parcel) => ({
      id: parcel.id,
      code: parcel.code,
      designation: parcel.designation,
      baleNumber: parcel.baleNumber,
      clientId: parcel.clientId,
      clientName: parcel.clientName,
      expectedQty: parcel.quantity,
      cbmOrigin: parcel.volume,
      cbmCurrent: parcel.volume,
    }));
}

export interface LineProgress {
  line: UnloadingLine;
  received: number;
  remaining: number;
  pendingQty: number;
  complete: boolean;
}

export function lineProgress(session: UnloadingSession): LineProgress[] {
  return session.lineOrder.map((id) => {
    const line = session.lines[id];
    const received = receivedQty(session, id);
    const pendingQty = session.operations
      .filter((op) => op.lineId === id && op.kind === "receive" && op.sync === "pending")
      .reduce((sum, op) => sum + (op.kind === "receive" ? op.quantity : 0), 0);
    return { line, received, remaining: line.expectedQty - received, pendingQty, complete: received >= line.expectedQty };
  });
}

/** Final state proposed at closure; the agent must confirm every non-complete line. */
export function proposedFinalState(progress: LineProgress): FinalLineState {
  if (progress.complete) return "complete";
  return progress.received > 0 ? "partial" : "absent";
}

export const finalStateLabels: Record<FinalLineState, string> = {
  complete: "Complet",
  partial: "Partiel",
  absent: "Absent",
};

/** Reopening is only possible on the business day of the closure (ICMA-32). */
export function canReopenToday(session: UnloadingSession, now: Date = new Date()) {
  return session.status === "closed" && !!session.closedAt && businessDayKey(session.closedAt) === businessDayKey(now);
}

/** Simulated server round-trip for actions that require a live connection (start, close, reopen). */
export function serverCall<T>(online: boolean, value: T): Promise<T> {
  return new Promise((resolve, reject) =>
    setTimeout(() => (online ? resolve(value) : reject(new Error("offline"))), 700)
  );
}
