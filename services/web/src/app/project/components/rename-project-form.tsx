import { FormControl, FormHelperText, Input, InputLabel } from "@mui/material";
import { useState } from "react";
import WrappedButton from "$src/app/components/wrapped-button";
import { messages } from "$src/i18n/messages";
import { useRenameProjectMutation } from "$src/store/projectsApi/projectsApiSlice";

type RenameProjectFormProps = {
  id: string;
  initialName: string;
};

export default function RenameProjectForm({
  id,
  initialName,
}: RenameProjectFormProps) {
  const [newName, setNewName] = useState(initialName);
  const [renameProject] = useRenameProjectMutation();

  const handleRename = async () => {
    if (!newName.trim()) return;
    await renameProject({
      id,
      newName: newName.trim(),
    });
    setNewName("");
  };

  return (
    <>
      <FormControl className="my-8 flex flex-col gap-2">
        <InputLabel htmlFor="new-project-name" className="text-white">
          {messages.ProjectPage.renameProjectForm.inputLabel}
        </InputLabel>
        <Input
          id="new-project-name"
          value={newName}
          aria-describedby="rename-project-helper-text"
          className="text-white"
          onChange={(event) => setNewName(event.target.value)}
        />
        <FormHelperText
          id="rename-project-helper-text"
          className="text-white"
        >
          {messages.ProjectPage.renameProjectForm.helperText}
        </FormHelperText>
      </FormControl>
      <WrappedButton
        content={messages.ProjectPage.renameProjectForm.submitButtonContent}
        onClick={handleRename}
      />
    </>
  );
}