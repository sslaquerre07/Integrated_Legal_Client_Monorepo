"use client"

import { closeNotify } from "$src/store/notify/notifySlice";
import { RootState } from "$src/store/store";
import { Alert, Snackbar } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";

export function Notifier() {
  const snack = useSelector((state: RootState) => state.notify);
  const dispatch = useDispatch();
  const close = (_?: unknown, reason?: string) => {
    if (reason === "clickaway") return;
    dispatch(closeNotify());
  };
  return (
    <Snackbar
      open={snack.open}
      autoHideDuration={snack.duration}
      onClose={close}
    >
      <Alert severity={snack.severity} variant={snack.variant} onClose={close}>
        {snack.message}
      </Alert>
    </Snackbar>
  );
}
