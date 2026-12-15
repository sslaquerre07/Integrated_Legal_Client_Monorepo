"use client";

import { useRouter } from "next/navigation";
import { useGetAllProjectsQuery } from "$src/store/projectsApi/projectsApiSlice";
import { useSignOutMutation } from "$src/store/authApi/authApiSlice";
import { messages } from "$src/i18n/messages";
import Loading from "$src/app/loading";
import {
  Button,
  Card,
  CardActionArea,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import WrappedModal from "$src/app/project/components/wrapped-modal";
import WrappedButton from "$src/app/project/components/wrapped-button";
import { useState } from "react";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import {
  CreateProjectForm,
  useCreateProjectForm,
} from "./components/create-project-form";
import { useDispatch } from "react-redux";
import { notify } from "$src/store/notify/notifySlice";
import { ProjectCard } from "./components/project-card";

export default function ProjectsPage() {
  const { data, isLoading, isError, error } = useGetAllProjectsQuery();
  const { form, formId } = useCreateProjectForm();

  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();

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
    <Stack className="bg-company min-h-screen flex flex-col gap-7 p-8 text-white">
      <Typography component="h1" variant="h4" color="inherit">
        {messages.ProjectsPage.title}
      </Typography>
      <Button
        variant="contained"
        onClick={() => void handleSignOut()}
        disabled={signOutState.isLoading}
      >
        {signOutState.isLoading
          ? messages.DashboardPage.signingOut
          : messages.DashboardPage.signOut}
      </Button>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
      <>
        <Stack
          direction="row"
          className="fixed bottom-8 right-8 z-10 flex items-center gap-2"
        >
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
                  dispatch(
                    notify({
                      message:
                        messages.ProjectsPage.projectCreatedNotification
                          .message,
                      severity: "success",
                    }),
                  );
                }}
              />
            }
            formControl={form.control}
            formId={formId}
            title={messages.ProjectsPage.createProjectModal.title}
            trigger={
              <Button
                variant="contained"
                onClick={() => {
                  setOpen(true);
                }}
              >
                {messages.ProjectsPage.createProjectButton.content}
              </Button>
            }
          />
        </Stack>
      </>
    </Stack>
  );
}
