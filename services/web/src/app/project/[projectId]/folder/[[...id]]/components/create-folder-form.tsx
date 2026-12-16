import React from "react";
import { FormControl, FormHelperText, Input, InputLabel } from "@mui/material";
import WrappedButton from "$src/app/project/components/wrapped-button";
import { useCreateFolderMutation } from "$src/store/nodesApi/nodesApiSlice";
import { messages } from "$src/i18n/messages";
import { useParams } from "next/navigation";
import { ProjectHomeProps } from "../page.types";

export default function CreateFolderForm() {
  const [folderName, setFolderName] = React.useState("");
  const [createFolder] = useCreateFolderMutation();
  const { projectId, id } = useParams<ProjectHomeProps>();
  const folderId = id !== undefined ? id[0] : null;

  const handleCreate = async () => {
    if (!folderName.trim()) return;
    await createFolder({
      projectId,
      name: folderName.trim(),
      parentId: folderId || undefined,
    });
    setFolderName("");
  };

  return (
    <>
      <FormControl className="flex flex-col gap-2 my-8">
        <InputLabel htmlFor="my-input" className="text-white">
          {messages.FoldersPage.createFolderModal.form.inputLabel}
        </InputLabel>
        <Input
          id="folder-name"
          value={folderName}
          className="text-white"
          onChange={(e) => setFolderName(e.target.value)}
        />
        <FormHelperText id="folder-name-helper-text" className="text-white">
          {messages.FoldersPage.createFolderModal.form.helperText}
        </FormHelperText>
      </FormControl>
      <WrappedButton
        content={messages.FoldersPage.createFolderModal.form.submitButtonContent}
        onClick={handleCreate}
      />
    </>
  );
}
