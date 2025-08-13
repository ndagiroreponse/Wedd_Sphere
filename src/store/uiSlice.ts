import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  isSidebarOpen: boolean;
  theme: "light" | "dark";
  notification: {
    message: string;
    type: "success" | "error" | "info";
  } | null;
}

const initialState: UIState = {
  isSidebarOpen: false,
  theme: "light",
  notification: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setTheme(state, action: PayloadAction<"light" | "dark">) {
      state.theme = action.payload;
    },
    showNotification(
      state,
      action: PayloadAction<{
        message: string;
        type: "success" | "error" | "info";
      }>
    ) {
      state.notification = action.payload;
    },
    clearNotification(state) {
      state.notification = null;
    },
  },
});

export const { toggleSidebar, setTheme, showNotification, clearNotification } =
  uiSlice.actions;
export default uiSlice.reducer;
