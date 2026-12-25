import { Alert, AlertColor, useColorScheme } from "@mui/material";
import { toast } from "sonner";

type ToastProps = {
  id: string | number;
  severity: AlertColor;
  message: string;
};

export function Toast({ id, severity, message }: ToastProps) {
  const { colorScheme } = useColorScheme();

  return (
    <Alert
      // Inverted on purpose: light toasts in dark mode, dark toasts in light mode
      className={colorScheme === "dark" ? "light" : "dark"}
      sx={{ bgcolor: "background.default", color: "text.primary" }}
      severity={severity}
      variant="outlined"
      onClose={() => toast.dismiss(id)}
    >
      {message}
    </Alert>
  );
}