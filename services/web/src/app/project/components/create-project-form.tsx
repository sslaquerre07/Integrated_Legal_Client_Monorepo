import WrappedButton from "$src/app/project/components/wrapped-button";
import { messages } from "$src/i18n/messages";
import { useCreateProjectMutation } from "$src/store/projectsApi/projectsApiSlice";
import { FormControl, FormHelperText, Input, InputLabel } from "@mui/material";
import { useState } from "react";

export default function CreateProjectForm() {
  const [projectName, setProjectName] = useState("");
  const [createProject] = useCreateProjectMutation();

  const handleCreate = async () => {
    if (!projectName.trim()) return;
    await createProject({
      name: projectName.trim(),
    });
    setProjectName("");
  };

  return (
    <>
      <FormControl className="flex flex-col gap-2 my-8">
        <InputLabel htmlFor="my-input" className="text-white">
          {messages.DashboardPage.createProjectForm.title}
        </InputLabel>
        <Input
          id="folder-name"
          value={projectName}
          className="text-white"
          onChange={(e) => setProjectName(e.target.value)}
        />
        <FormHelperText id="folder-name-helper-text" className="text-white">
          {messages.DashboardPage.createProjectForm.nameHelperText}
        </FormHelperText>
      </FormControl>
      <WrappedButton
        content={messages.DashboardPage.createProjectForm.submitButtonContent}
        onClick={handleCreate}
      />
    </>
  );
}
