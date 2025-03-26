import { configureStore } from "@reduxjs/toolkit";
import vendorReducer from "./vendorSlice";
import bookingReducer from "./bookingSlice";
import uiReducer from "./uiSlice";

export const store = configureStore({
  reducer: {
    vendors: vendorReducer,
    bookings: bookingReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
