import { useMemo } from "react";
import { findGroupage, groupagesForSite } from "@/lib/mock-groupage-data";
import { Parcel, parcels, parcelStatus, ParcelStatus, parcelStatusLabel } from "@/lib/mock-parcels-data";
import { useAppSelector } from "@/store/hooks";

export interface ParcelView extends Parcel {
  status: ParcelStatus;
  statusLabel: string;
  exitedAt?: string;
}

/** Published parcels with their live logistic status (exits and unloading recorded in the store). */
export function useParcels(): ParcelView[] {
  const exits = useAppSelector((state) => state.parcels.exits);
  const sessions = useAppSelector((state) => state.unloading.sessions);
  const closedUnloadingIds = useClosedUnloadingIds();

  return useMemo(
    () =>
      parcels.map((parcel) => {
        const groupage = findGroupage(parcel.groupageId);
        let status = parcelStatus(parcel, groupage, exits, closedUnloadingIds);
        // A line declared absent at closure was not unloaded.
        if (status === "decharge" && sessions[parcel.groupageId]?.finalStates?.[parcel.id] === "absent") {
          status = "arrive";
        }
        return { ...parcel, status, statusLabel: parcelStatusLabel(status, groupage), exitedAt: exits[parcel.id]?.at };
      }),
    [exits, sessions, closedUnloadingIds]
  );
}

/** Groupages whose unloading was closed in this app. */
export function useClosedUnloadingIds(): string[] {
  const sessions = useAppSelector((state) => state.unloading.sessions);
  return useMemo(
    () => Object.values(sessions).filter((session) => session.status === "closed").map((session) => session.groupageId),
    [sessions]
  );
}

/** The agent's unloading site id (ICMA-42). */
export function useSiteId(): string {
  return useAppSelector((state) => state.auth.siteId);
}

/** Published groupages heading to the agent's unloading site (ICMA-42). */
export function useSiteGroupages() {
  const siteId = useSiteId();
  return useMemo(() => groupagesForSite(siteId), [siteId]);
}
