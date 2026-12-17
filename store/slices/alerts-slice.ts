import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/**
 * Daily overdue-debt alert acknowledgement (ICMA-19): which debts were already
 * shown to the agent on a given business day. Kept in memory for now, so the
 * alert shows again after a cold start until a persistent store is added.
 */
interface AlertsState {
  overdueAckDay: string | null;
  overdueAckDebtIds: string[];
}

const initialState: AlertsState = {
  overdueAckDay: null,
  overdueAckDebtIds: [],
};

const alertsSlice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    acknowledgeOverdue: (state, action: PayloadAction<{ day: string; debtIds: string[] }>) => {
      const { day, debtIds } = action.payload;
      if (state.overdueAckDay !== day) {
        state.overdueAckDay = day;
        state.overdueAckDebtIds = [];
      }
      state.overdueAckDebtIds = [...new Set([...state.overdueAckDebtIds, ...debtIds])];
    },
  },
});

export const { acknowledgeOverdue } = alertsSlice.actions;
export default alertsSlice.reducer;
