"use client";

import { useRouter } from "next/navigation";
import { useGetAllProjectsQuery } from "$src/store/projectsApi/projectsApiSlice";
import { useSignOutMutation } from "$src/store/authApi/authApiSlice";
import { messages } from "$src/i18n/messages";
import Loading from "$src/app/loading";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import WrappedModal from "$src/app/project/components/wrapped-modal";
import WrappedButton from "$src/app/project/components/wrapped-button";
import CreateProjectForm from "$src/app/project/components/create-project-form";

import Loading from "$src/app/loading";
import {
  Button,
  Card,
  CardActionArea,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import { useState } from "react";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import {
  CreateProjectForm,
  useProjectForm,
} from "./components/create-project-form";
import { useDispatch } from "react-redux";
import { notify } from "$src/store/notify/notifySlice";

export default function ProjectsPage() {
  const { data, isLoading, isError, error } = useGetAllProjectsQuery();
  const { form, formId } = useProjectForm();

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
          <Card
            key={project.id}
            className="flex h-24 items-center whitespace-nowrap rounded-lg bg-white/5 text-white"
          >
            <CardActionArea
              component={Link}
              href={`/project/${encodeURIComponent(project.id)}/folder`}
              className="flex min-w-0 flex-1 items-center justify-start gap-3 self-stretch px-3 font-roboto-mono text-xl font-bold"
            >
              <span className="min-w-0 truncate" title={project.name}>
                {project.name}
              </span>
            </CardActionArea>
          </Card>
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
