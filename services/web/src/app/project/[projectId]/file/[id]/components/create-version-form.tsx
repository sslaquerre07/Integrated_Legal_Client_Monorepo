"use client";

import { Alert, Stack } from "@mui/material";
import { useParams } from "next/navigation";
import { useId } from "react";
import { UseFormReturn, useForm, useFormState } from "react-hook-form";
import { FormFileInputField } from "$src/app/project/[projectId]/folder/[[...id]]/components/form-file-input-field";
import { useCreateFileVersionMutation } from "$src/store/nodesApi/nodesApiSlice";
import { FileViewProps } from "../page.types";

type CreateVersionFormValues = {
  file: File[];
};

export function useCreateVersionForm() {
  const form = useForm<CreateVersionFormValues>({
    defaultValues: { file: [] },
  });

  return { form, formId: useId() };
}

type CreateVersionFormProps = {
  form: UseFormReturn<CreateVersionFormValues>;
  formId: string;
  onDone: () => void;
};

export default function CreateVersionForm({
  form,
  formId,
  onDone,
}: CreateVersionFormProps) {
  const [createVersion, { isError }] = useCreateFileVersionMutation();
  const { id: nodeId } = useParams<FileViewProps>();
  const { isSubmitting } = useFormState({ control: form.control });

  const onSubmit = form.handleSubmit(async ({ file }) => {
    const result = await createVersion({ nodeId: nodeId, file: file[0] });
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
      <FormFileInputField
        name="file"
        control={form.control}
        label="Please select a file"
        disabled={isSubmitting}
        rules={{
          validate: {
            notEmpty: (value?: File[]) =>
              (value && value.length > 0) || "Please choose a file",
            onlyOne: (value?: File[]) =>
              (value && value.length === 1) || "Please select one file", // Should not be possible to reach even
          },
        }}
      />
      {isError && <Alert severity="error">{"An error occured."}</Alert>}
    </Stack>
  );
}
