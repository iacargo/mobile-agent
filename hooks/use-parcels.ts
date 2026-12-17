import { useMemo } from "react";
import { findGroupage } from "@/lib/mock-groupage-data";
import { Parcel, parcels, parcelStatus, ParcelStatus } from "@/lib/mock-parcels-data";
import { useAppSelector } from "@/store/hooks";

export interface ParcelView extends Parcel {
  status: ParcelStatus;
  exitedAt?: string;
}

/** Published parcels with their live logistic status (exits recorded in the store). */
export function useParcels(): ParcelView[] {
  const exits = useAppSelector((state) => state.parcels.exits);
  const closedUnloadingIds = useClosedUnloadingIds();

  return useMemo(
    () =>
      parcels.map((parcel) => ({
        ...parcel,
        status: parcelStatus(parcel, findGroupage(parcel.groupageId), exits, closedUnloadingIds),
        exitedAt: exits[parcel.id]?.at,
      })),
    [exits, closedUnloadingIds]
  );
}

/** Groupages whose unloading was closed in this app. Empty until the unloading module exists. */
export function useClosedUnloadingIds(): string[] {
  return EMPTY;
}

const EMPTY: string[] = [];
