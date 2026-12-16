"use client";

import { useCreateFileMutation } from "$src/store/nodesApi/nodesApiSlice";
import { FormControl, Input, Typography } from "@mui/material";
import React, { useState } from "react";
import { getErrorMessage } from "$src/utils/general-helper";
import { messages } from "$src/i18n/messages";
import { useParams } from "next/navigation";
import { ProjectHomeProps } from "../page.types";
import WrappedButton from "$src/app/project/components/wrapped-button";

export default function CreateFileForm() {
  const [createFile, { isError, error }] = useCreateFileMutation();
  const { projectId, id } = useParams<ProjectHomeProps>();
  const folderId = id !== undefined ? id[0] : null;
  const [files, setFiles] = useState<File[]>([]);

  // Uploads the user-selected files
  const handleCreateFile = () =>
    files.forEach((file) =>
      createFile({ projectId, parentId: folderId || undefined, file }),
    );

  // Updates the state object whenever user changes their uploads
  // Beneficial once we implement a custom drag-and-drop component
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const new_files = Array.from(e.target.files!);
    setFiles(new_files);
  };

  return (
    <>
      <FormControl className="flex flex-col gap-2 my-8">
        <Input
          type="file"
          inputProps={{ multiple: true }}
          id="my-files"
          onChange={handleFileChange}
        />
      </FormControl>
      <WrappedButton
        content={messages.FoldersPage.createFileModal.form.submitButtonContent}
        onClick={handleCreateFile}
      />
      {isError && (
        <Typography>
          {messages.FoldersPage.createFileModal.form.errorPrefix}{" "}
          {getErrorMessage(error)}
        </Typography>
      )}
    </>
  );
}
