import { Alert, Stack } from "@mui/material";
import { useForm, UseFormReturn, useFormState } from "react-hook-form";
import { FormTextField } from "../../components/form-text-field";
import { useId } from "react";
import { useRenameProjectMutation } from "$src/store/projectsApi/projectsApiSlice";
import { messages } from "$src/i18n/messages";

/**
 * Hook for creating and managing the rename project form.
 * Starts with the project's current name, and follows it when it changes.
 * Note: To be called only once at the top level.
 */
export function useRenameProjectForm(currentName: string) {
  const form = useForm({
    defaultValues: { projectName: currentName },
    mode: "onTouched",
  });
  return { form, formId: useId() };
}

type RenameProjectFormProps = {
  projectId: string;
  form: UseFormReturn<{ projectName: string }>;
  formId: string;
  onDone: () => void;
};

export function RenameProjectForm({
  projectId,
  form,
  formId,
  onDone,
}: RenameProjectFormProps) {
  const [renameProject, { isError }] = useRenameProjectMutation();

  const { isSubmitting, defaultValues } = useFormState({
    control: form.control,
  });

  const onSubmit = form.handleSubmit(async ({ projectName }) => {
    const result = await renameProject({ id: projectId, newName: projectName });
    if (result.error) return;

    form.reset({ projectName });
    onDone();
  });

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
        label={messages.ProjectsPage.renameProjectForm.nameLabel}
        name="projectName"
        rules={{
          required: messages.ProjectsPage.renameProjectForm.nameValidationError,
          validate: {
            nonEmpty: (value: string) =>
              value.trim().length > 0 ||
              messages.ProjectsPage.renameProjectForm.nameValidationError,
            notSame: (value: string) =>
              value.trim() !==
                (defaultValues && defaultValues["projectName"]) ||
              messages.ProjectsPage.renameProjectForm.nameValidationError,
          },
        }}
      />
      {isError && (
        <Alert severity="error">
          {messages.ProjectsPage.renameProjectForm.serverError}
        </Alert>
      )}
    </Stack>
  );
}
