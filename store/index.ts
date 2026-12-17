import { configureStore } from "@reduxjs/toolkit";
import alertsReducer from "./slices/alerts-slice";
import authReducer from "./slices/auth-slice";
import basketsReducer from "./slices/baskets-slice";
import notificationsReducer from "./slices/notifications-slice";
import parcelsReducer from "./slices/parcels-slice";
import unloadingReducer from "./slices/unloading-slice";

export const store = configureStore({
  reducer: {
    alerts: alertsReducer,
    auth: authReducer,
    baskets: basketsReducer,
    notifications: notificationsReducer,
    parcels: parcelsReducer,
    unloading: unloadingReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
