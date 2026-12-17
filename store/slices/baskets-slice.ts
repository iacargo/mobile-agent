import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/**
 * A sales basket prepared on mobile (ICMA-8/9). It is NOT a sale: only the
 * cash desk validates it, after loading it into its own sale reducer.
 */
export interface Basket {
  id: string;
  clientId: string;
  commercialId: string;
  parcelIds: string[];
  total: number;
  createdAt: string;
  status: "transmis";
}

interface BasketsState {
  items: Basket[];
}

const initialState: BasketsState = {
  items: [],
};

const basketsSlice = createSlice({
  name: "baskets",
  initialState,
  reducers: {
    /** Idempotent on the basket id. */
    basketTransmitted: (state, action: PayloadAction<Basket>) => {
      if (state.items.some((basket) => basket.id === action.payload.id)) return;
      state.items.unshift(action.payload);
    },
  },
});

export const { basketTransmitted } = basketsSlice.actions;
export default basketsSlice.reducer;
