import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { initialParcelExits, ParcelExit } from "@/lib/mock-parcels-data";

interface ParcelsState {
  /** Physical exits by parcel id (ICMA-33). */
  exits: Record<string, ParcelExit>;
}

const initialState: ParcelsState = {
  exits: initialParcelExits,
};

const parcelsSlice = createSlice({
  name: "parcels",
  initialState,
  reducers: {
    /** A parcel exits only once: a second confirmation is ignored. */
    recordExit: (state, action: PayloadAction<{ parcelId: string; at: string; by: string }>) => {
      const { parcelId, at, by } = action.payload;
      if (state.exits[parcelId]) return;
      state.exits[parcelId] = { at, by };
    },
  },
});

export const { recordExit } = parcelsSlice.actions;
export default parcelsSlice.reducer;
