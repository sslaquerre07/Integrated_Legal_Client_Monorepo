import { Alert, Stack } from "@mui/material";
import { useId } from "react";
import { useForm, UseFormReturn, useFormState } from "react-hook-form";
import { FormTextField } from "$src/app/components/form-text-field";
import { useRenameNodeMutation } from "$src/store/nodesApi/nodesApiSlice";
import { messages } from "$src/i18n/messages";

type RenameNodeFormValues = {
  name: string;
};

export function useRenameNodeForm(currentName: string) {
  const form = useForm<RenameNodeFormValues>({
    defaultValues: { name: currentName },
    mode: "onTouched",
  });

  return { form, formId: useId() };
}

type RenameNodeFormProps = {
  nodeId: string;
  form: UseFormReturn<RenameNodeFormValues>;
  formId: string;
  onDone: () => void;
};

export default function RenameNodeForm({
  nodeId,
  form,
  formId,
  onDone,
}: RenameNodeFormProps) {
  const [renameNode, { isError }] = useRenameNodeMutation();
  const { defaultValues, isSubmitting } = useFormState({
    control: form.control,
  });

  const onSubmit = form.handleSubmit(async ({ name }) => {
    const trimmedName = name.trim();
    const result = await renameNode({ id: nodeId, name: trimmedName });
    if (result.error) return;

    form.reset({ name: trimmedName });
    onDone();
  });

  const validationError =
    messages.FoldersPage.renameNodeModal.form.nameValidationError;

  return (
    <Stack
      spacing={2}
      component="form"
      id={formId}
      noValidate
      onSubmit={onSubmit}
    >
      <FormTextField
        disabled={isSubmitting}
        control={form.control}
        label={messages.FoldersPage.renameNodeModal.form.inputLabel}
        name="name"
        rules={{
          required: validationError,
          validate: {
            nonEmpty: (value: string) =>
              value.trim().length > 0 || validationError,
            notSame: (value: string) =>
              value.trim() !== defaultValues?.name ||
              messages.FoldersPage.renameNodeModal.form.sameNameValidationError,
          },
        }}
      />
      {isError && (
        <Alert severity="error">
          {messages.FoldersPage.renameNodeModal.form.serverError}
        </Alert>
      )}
    </Stack>
  );
}
