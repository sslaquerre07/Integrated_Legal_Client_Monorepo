import { toast } from "sonner";
import { Alert } from "@mui/material";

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
