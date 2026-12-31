"use client";

import { useRouter } from "next/navigation";
import { useGetAllProjectsQuery } from "$src/store/projectsApi/projectsApiSlice";
import { useSignOutMutation } from "$src/store/authApi/authApiSlice";
import { messages } from "$src/i18n/messages";
import Loading from "$src/app/loading";
import { Button, Fab, Grid, Stack, Typography } from "@mui/material";
import { useState } from "react";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import {
  CreateProjectForm,
  useCreateProjectForm,
} from "./components/create-project-form";
import { ProjectCard } from "$src/app/project/components/project-card";
import { notify } from "$src/utils/notify";
import { Add as AddIcon } from "@mui/icons-material";

export default function ProjectsPage() {
  const { data, isLoading, isError, error } = useGetAllProjectsQuery();
  const { form, formId } = useCreateProjectForm();

  const [open, setOpen] = useState(false);

  const router = useRouter();
  const [signOut, signOutState] = useSignOutMutation();

  const handleSignOut = async () => {
    await signOut()
      .unwrap()
      .then(() => router.replace("/"))
      .catch(() => undefined);
  };

  if (isError) throw error;
  if (isLoading || !data) return <Loading />;

  return (
    <>
      <Stack spacing={4} className="p-page">
        <Stack spacing={4} direction="row" className="justify-between">
          <Typography component="h1" variant="h4">
            {messages.ProjectsPage.title}
          </Typography>
          <Button
            variant="outlined"
            onClick={() => void handleSignOut()}
            disabled={signOutState.isLoading}
          >
            {signOutState.isLoading
              ? messages.ProjectsPage.signingOut
              : messages.ProjectsPage.signOut}
          </Button>
        </Stack>

        <Grid container spacing={2}>
          {data.map((project) => (
            <Grid
              key={project.id}
              size={{ xs: 12, sm: 6, md: 5, lg: 4, xl: 3 }}
            >
              <ProjectCard project={project} />
            </Grid>
          ))}
        </Grid>
      </Stack>

      <Fab
        color="primary"
        variant="extended"
        className="fixed bottom-8 right-8"
        onClick={() => {
          setOpen(true);
        }}
      >
        <AddIcon sx={{ mr: 1 }} />
        {messages.ProjectsPage.createProjectButton.content}
      </Fab>

      <WrappedDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        content={
          <CreateProjectForm
            form={form}
            formId={formId}
            onDone={() => {
              setOpen(false);
              notify.success(
                messages.ProjectsPage.projectCreatedNotification.message,
              );
            }}
          />
        }
        formControl={form.control}
        formId={formId}
        title={messages.ProjectsPage.createProjectModal.title}
      />
    </>
  );
}
