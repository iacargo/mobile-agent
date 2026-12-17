import { configureStore } from "@reduxjs/toolkit";
import alertsReducer from "./slices/alerts-slice";
import authReducer from "./slices/auth-slice";
import basketsReducer from "./slices/baskets-slice";
import notificationsReducer from "./slices/notifications-slice";
import parcelsReducer from "./slices/parcels-slice";

export const store = configureStore({
  reducer: {
    alerts: alertsReducer,
    auth: authReducer,
    baskets: basketsReducer,
    notifications: notificationsReducer,
    parcels: parcelsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
