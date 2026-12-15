import { Alert, Stack } from "@mui/material";
import { useForm, UseFormReturn, useFormState } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { FormTextField } from "./form-text-field";
import { useId } from "react";
import { useRenameProjectMutation } from "$src/store/projectsApi/projectsApiSlice";
import { messages } from "$src/i18n/messages";

const schema = z.object({
  name: z
    .string(messages.ProjectsPage.renameProjectForm.nameValidationError)
    .trim()
    .nonempty(),
});

type RenameProject = z.infer<typeof schema>;

/**
 * Hook for creating and managing the rename project form.
 * Starts with the project's current name, and follows it when it changes.
 * Note: To be called only once at the top level.
 */
export function useRenameProjectForm(currentName: string) {
  const form = useForm<RenameProject>({
    resolver: zodResolver(schema),
    values: { name: currentName },
    mode: "onTouched",
  });
  return { form, formId: useId() };
}

type RenameProjectFormProps = {
  projectId: string;
  form: UseFormReturn<RenameProject>;
  formId: string;
  onDone: () => void;
};

export function RenameProjectForm({
  projectId,
  form,
  formId,
  onDone,
}: RenameProjectFormProps) {
  const [renameProject] = useRenameProjectMutation();

  const { errors, isSubmitting } = useFormState({ control: form.control });
  const serverError = errors.root?.server?.message;

  const onSubmit = form.handleSubmit(async ({ name }) => {
    const result = await renameProject({ id: projectId, newName: name });
    if (result.error) {
      form.setError("root.server", {
        message: messages.ProjectsPage.renameProjectForm.serverError,
      });
      return;
    }
    form.reset({ name });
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
        name="name"
      />
      {serverError && <Alert severity="error">{serverError}</Alert>}
    </Stack>
  );
}
