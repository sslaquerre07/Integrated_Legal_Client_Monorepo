import { Alert, Stack } from "@mui/material";
import { useForm, UseFormReturn, useFormState } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { FormTextField } from "./form-text-field";
import { useId } from "react";
import { useCreateProjectMutation } from "$src/store/projectsApi/projectsApiSlice";
import { messages } from "$src/i18n/messages";

const schema = z.object({
  name: z
    .string(messages.ProjectsPage.createProjectForm.nameValidationError)
    .trim()
    .nonempty(),
});

const defaultValues = { name: "" };

type Project = z.infer<typeof schema>;

/**
 * Hook for creating and managing project form.
 * Returns useful state for validation, and submission.
 * Note: To be called only once at the top level.
 */
export function useCreateProjectForm() {
  const form = useForm<Project>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onTouched",
  });
  return { form, formId: useId() };
}

type CreateProjectFormProps = {
  form: UseFormReturn<Project>;
  formId: string;
  onDone: () => void;
};

// TODO: Move this to organization level

export function CreateProjectForm({
  form,
  formId,
  onDone,
}: CreateProjectFormProps) {
  const [createProject] = useCreateProjectMutation();

  // useFormState reads additional state info about the form using just the control
  const { errors, isSubmitting } = useFormState({ control: form.control });
  const serverError = errors.root?.server?.message;

  const onSubmit = form.handleSubmit(async (project: Project) => {
    const result = await createProject({ name: project.name });
    if (result.error) {
      form.setError("root.server", {
        message: messages.ProjectsPage.createProjectForm.serverError,
      });
      return;
    }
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
        name="name"
      />
      {serverError && <Alert severity="error">{serverError}</Alert>}
    </Stack>
  );
}
