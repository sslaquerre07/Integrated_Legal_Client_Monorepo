import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AlertColor, AlertProps } from "@mui/material";

interface NotifyState {
  open: boolean;
  message: string;
  severity?: AlertColor; // 'success' | 'info' | 'warning' | 'error'
  variant?: AlertProps["variant"]; // 'filled' | 'outlined' | 'standard'
  duration?: number | null; // milliseconds; null means the snackbar stays untils it's manually closed
}

const initialState: NotifyState = {
  open: false,
  message: "",
  severity: "info",
  variant: "standard",
  duration: 4000,
};

const notifySlice = createSlice({
  name: "notify",
  initialState,
  reducers: {
    notify: (state, action: PayloadAction<Partial<NotifyState>>) => {
      state.open = true;
      state.message = action.payload.message ?? state.message;
      state.severity = action.payload.severity ?? initialState.severity;
      state.variant = action.payload.variant ?? initialState.variant;
      state.duration =
        action.payload.duration !== undefined
          ? action.payload.duration
          : initialState.duration;
    },
    closeNotify: (state) => {
      state.open = false;
    },
  },
});

export const { notify, closeNotify } = notifySlice.actions;
export default notifySlice.reducer;
