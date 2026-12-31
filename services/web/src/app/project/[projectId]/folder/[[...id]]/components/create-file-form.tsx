"use client";

import { Alert, Stack } from "@mui/material";
import { useParams } from "next/navigation";
import { useId, useState } from "react";
import { UseFormReturn, useForm, useFormState } from "react-hook-form";
import { messages } from "$src/i18n/messages";
import { useCreateFileMutation } from "$src/store/nodesApi/nodesApiSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import { ProjectHomeProps } from "../page.types";
import { FormFileInputField } from "$src/app/project/[projectId]/folder/[[...id]]/components/form-file-input-field";

type CreateFileFormValues = {
  files: File[];
};

export function useCreateFileForm() {
  const form = useForm<CreateFileFormValues>({
    defaultValues: { files: [] },
  });

  return { form, formId: useId() };
}

type CreateFileFormProps = {
  form: UseFormReturn<CreateFileFormValues>;
  formId: string;
  onDone: () => void;
};

export default function CreateFileForm({
  form,
  formId,
  onDone,
}: CreateFileFormProps) {
  const [createFile] = useCreateFileMutation();
  const [serverError, setServerError] = useState<string>();
  const { projectId, id } = useParams<ProjectHomeProps>();
  const { isSubmitting } = useFormState({ control: form.control });
  const text = messages.FoldersPage.createFileModal.form;

  const onSubmit = form.handleSubmit(async ({ files }) => {
    setServerError(undefined);
    const results = await Promise.all(
      files.map((file) => createFile({ projectId, parentId: id?.[0], file })),
    );

    const failedResult = results.find((result) => result.error);
    if (failedResult?.error) {
      // Keep only the files that failed, so trying again doesn't upload the rest twice
      form.setValue(
        "files",
        files.filter((_, index) => results[index].error),
      );
      setServerError(
        `${text.errorPrefix} ${getErrorMessage(failedResult.error)}`,
      );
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
      <FormFileInputField
        name="files"
        control={form.control}
        label={text.inputLabel}
        rules={{
          validate: (files?: File[]) =>
            (files && files.length > 0) || text.fileValidationError,
        }}
        disabled={isSubmitting}
        multiple
      />
      {serverError && <Alert severity="error">{serverError}</Alert>}
    </Stack>
  );
}
