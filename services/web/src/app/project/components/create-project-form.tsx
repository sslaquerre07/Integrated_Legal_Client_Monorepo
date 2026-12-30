import { Alert, Stack } from "@mui/material";
import { useForm, UseFormReturn, useFormState } from "react-hook-form";
import { FormTextField } from "$src/app/components/form-text-field";
import { useId } from "react";
import { useCreateProjectMutation } from "$src/store/projectsApi/projectsApiSlice";
import { messages } from "$src/i18n/messages";

/**
 * Hook for creating and managing project form.
 * Returns useful state for validation, and submission.
 * Note: To be called only once at the top level.
 */
export function useCreateProjectForm() {
  const form = useForm({
    defaultValues: { projectName: "" },
    mode: "onTouched",
  });
  return { form, formId: useId() };
}

type CreateProjectFormProps = {
  form: UseFormReturn<{ projectName: string }>;
  formId: string;
  onDone: () => void;
};

export function CreateProjectForm({
  form,
  formId,
  onDone,
}: CreateProjectFormProps) {
  const [createProject, { isError }] = useCreateProjectMutation();

  // useFormState reads additional state info about the form using just the control
  const { isSubmitting } = useFormState({ control: form.control });

  const onSubmit = form.handleSubmit(async ({ projectName }) => {
    const result = await createProject({ name: projectName });
    if (result.error) return;

    form.reset();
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
        label={messages.ProjectsPage.createProjectForm.nameLabel}
        name="projectName"
        rules={{
          required: messages.ProjectsPage.createProjectForm.nameValidationError,
          validate: {
            nonEmpty: (value: string) =>
              value.trim().length > 0 ||
              messages.ProjectsPage.createProjectForm.nameValidationError,
          },
        }}
      />
      {isError && (
        <Alert severity="error">
          {messages.ProjectsPage.createProjectForm.serverError}
        </Alert>
      )}
    </Stack>
  );
}
