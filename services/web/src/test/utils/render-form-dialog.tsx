import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import { theme } from "$src/theme/theme";

type FormHookResult<T extends FieldValues> = {
  form: UseFormReturn<T>;
  formId: string;
};

type RenderFormDialogOptions<T extends FieldValues> = {
  useForm: () => FormHookResult<T>;
  renderForm: (props: {
    form: UseFormReturn<T>;
    formId: string;
    onDone: () => void;
  }) => ReactElement;
  title?: string;
  onDone?: () => void;
  onClose?: () => void;
};

export function renderFormDialog<T extends FieldValues>({
  useForm,
  renderForm,
  title = "Dialog",
  onDone = jest.fn(),
  onClose = jest.fn(),
}: RenderFormDialogOptions<T>) {
  function Harness() {
    const { form, formId } = useForm();

    return (
      <ThemeProvider theme={theme}>
        <WrappedDialog
          open
          onClose={onClose}
          title={title}
          content={renderForm({ form, formId, onDone })}
          formControl={form.control}
          formId={formId}
        />
      </ThemeProvider>
    );
  }

  return { onDone, onClose, ...render(<Harness />) };
}
