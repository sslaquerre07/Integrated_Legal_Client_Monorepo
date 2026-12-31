import { Toast } from "$src/app/components/toast";
import { toast } from "sonner";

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
  success: (message: string) =>
    toast.custom((id) => (
      <Toast id={id} severity="success" message={message} />
    )),
  error: (message: string) =>
    toast.custom((id) => <Toast id={id} severity="error" message={message} />),
};
