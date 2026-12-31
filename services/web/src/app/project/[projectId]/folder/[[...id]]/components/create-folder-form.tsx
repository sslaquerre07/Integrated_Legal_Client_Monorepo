import { Alert, Stack } from "@mui/material";
import { useId } from "react";
import { useForm, UseFormReturn, useFormState } from "react-hook-form";
import { useParams } from "next/navigation";
import { FormTextField } from "$src/app/components/form-text-field";
import { useCreateFolderMutation } from "$src/store/nodesApi/nodesApiSlice";
import { messages } from "$src/i18n/messages";
import { ProjectHomeProps } from "../page.types";

export function useCreateFolderForm() {
  const form = useForm({
    defaultValues: { folderName: "" },
    mode: "onTouched",
  });

  return { form, formId: useId() };
}

type CreateFolderFormProps = {
  form: UseFormReturn<{ folderName: string }>;
  formId: string;
  onDone: () => void;
};

export function CreateFolderForm({
  form,
  formId,
  onDone,
}: CreateFolderFormProps) {
  const [createFolder, { isError }] = useCreateFolderMutation();
  const { projectId, id } = useParams<ProjectHomeProps>();
  const folderId = id !== undefined ? id[0] : undefined;
  const { isSubmitting } = useFormState({ control: form.control });

  const onSubmit = form.handleSubmit(async ({ folderName }) => {
    const trimmedName = folderName.trim();
    const result = await createFolder({
      projectId,
      name: trimmedName,
      parentId: folderId,
    });
    if (result.error) return;

    form.reset();
    onDone();
  });

  const validationError =
    messages.FoldersPage.createFolderModal.form.nameValidationError;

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
        label={messages.FoldersPage.createFolderModal.form.inputLabel}
        name="folderName"
        rules={{
          required: validationError,
          validate: {
            nonEmpty: (value: string) =>
              value.trim().length > 0 || validationError,
          },
        }}
      />
      {isError && (
        <Alert severity="error">
          {messages.FoldersPage.createFolderModal.form.serverError}
        </Alert>
      )}
    </Stack>
  );
}
