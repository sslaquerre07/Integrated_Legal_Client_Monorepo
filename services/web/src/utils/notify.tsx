import { toast } from "sonner";
import { Alert } from "@mui/material";

/**
 * Displays dismissible Material UI `Alert` notifications using Sonner toasts.
 *
 * @example
 * ```tsx
 * notify.success("Profile updated.");
 * notify.error("Unable to connect to the server.");
 * ```
 */
export const notify = {
  success: (message: string) => {
    return toast.custom((t) => (
      <Alert
        sx={{ background: "white" }}
        severity="success"
        variant="outlined"
        onClose={() => toast.dismiss(t)}
      >
        {message}
      </Alert>
    ));
  },
  error: (message: string) => {
    return toast.custom((t) => (
      <Alert
        sx={{ background: "white" }}
        severity="error"
        variant="outlined"
        onClose={() => toast.dismiss(t)}
      >
        {message}
      </Alert>
    ));
  },
};
