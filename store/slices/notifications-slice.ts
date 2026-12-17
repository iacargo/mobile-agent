import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Notification, notifications as initialNotifications } from "@/lib/mock-notifications-data";

interface NotificationsState {
  items: Notification[];
}

const initialState: NotificationsState = {
  items: initialNotifications,
};

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    /** Ignored when a notification with the same id already exists (no duplicates on retry). */
    pushNotification: (state, action: PayloadAction<Omit<Notification, "read" | "time"> & { time?: string }>) => {
      if (state.items.some((item) => item.id === action.payload.id)) return;
      state.items.unshift({ time: "À l'instant", ...action.payload, read: false });
    },
    markRead: (state, action: PayloadAction<string>) => {
      const item = state.items.find((notification) => notification.id === action.payload);
      if (item) item.read = true;
    },
    markAllRead: (state) => {
      for (const item of state.items) item.read = true;
    },
  },
});

export const { pushNotification, markRead, markAllRead } = notificationsSlice.actions;
export default notificationsSlice.reducer;
