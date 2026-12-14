"use client";
import Alert, { type AlertColor, type AlertProps } from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";

type NotifyOptions = {
  severity?: AlertColor; // 'success' | 'info' | 'warning' | 'error'
  variant?: AlertProps["variant"]; // 'filled' | 'outlined' | 'standard'
  duration?: number | null; // milliseconds; null stays until closed
};
type Notify = (message: string, options?: NotifyOptions) => void;

const defaults: Required<NotifyOptions> = {
  severity: "success",
  variant: "standard",
  duration: 4000,
};

const NotifyContext = createContext<Notify | null>(null);

// One snackbar for the whole app.
// Currently wrapped around the home page through layout.tsx
export function NotifyProvider({ children }: { children: ReactNode }) {
  const [snack, setSnack] = useState({ open: false, message: "", ...defaults });
  const notify = useCallback<Notify>(
    (message, options) =>
      setSnack({ open: true, message, ...defaults, ...options }),
    [],
  );
  const close = (_?: unknown, reason?: string) => {
    if (reason === "clickaway") return;
    setSnack((s) => ({ ...s, open: false }));
  };

  // TODO: Could do: Potentially add undo capability
  return (
    <NotifyContext value={notify}>
      {children}
      <Snackbar
        open={snack.open}
        autoHideDuration={snack.duration}
        onClose={close}
      >
        <Alert
          severity={snack.severity}
          variant={snack.variant}
          onClose={close}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </NotifyContext>
  );
}

export function useNotify() {
  const notify = useContext(NotifyContext);
  if (!notify) throw new Error("useNotify needs a <NotifyProvider> above it");
  return notify;
}
