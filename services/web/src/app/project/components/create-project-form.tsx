import WrappedButton from "$src/app/components/wrapped-button";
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
          Create Project
        </InputLabel>
        <Input
          id="folder-name"
          value={projectName}
          className="text-white"
          onChange={(e) => setProjectName(e.target.value)}
        />
        <FormHelperText id="folder-name-helper-text" className="text-white">
          Type in the name of the project
        </FormHelperText>
      </FormControl>
      <WrappedButton content="Submit" onClick={handleCreate} />
    </>
  );
}
