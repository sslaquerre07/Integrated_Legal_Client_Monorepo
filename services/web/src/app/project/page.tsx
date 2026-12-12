"use client";

import { useGetAllProjectsQuery } from "$src/store/projectsApi/projectsApiSlice";
import { messages } from "$src/i18n/messages";
import Loading from "$src/app/loading";
import { Card, CardActionArea, Link, Stack, Typography } from "@mui/material";
import WrappedModal from "$src/app/components/wrapped-modal";
import WrappedButton from "$src/app/components/wrapped-button";
import BackButton from "$src/app/components/back-button";
import CreateProjectForm from "$src/app/project/components/create-project-form";

export default function ProjectsPage() {
  const { data, isLoading, isError, error } = useGetAllProjectsQuery();

  if (isError) throw error;
  if (isLoading || !data) return <Loading />;

  return (
    <Stack className="bg-company min-h-screen flex flex-col gap-7 p-8 text-white">
      <Typography component="h1" variant="h4" color="inherit">
        {messages.ProjectPage.title}
      </Typography>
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
          className="fixed bottom-8 left-8 z-10 flex items-center gap-2"
        >
          <BackButton goBackToWhere="/" />
          <span className="whitespace-nowrap text-lg font-semibold text-white">
            {messages.ProjectPage.backToDashboardLabel}
          </span>
        </Stack>
        <Stack
          direction="row"
          className="fixed bottom-8 right-8 z-10 flex items-center gap-2"
        >
          <WrappedModal
            title={messages.ProjectPage.createProjectModal.title}
            content={<CreateProjectForm />}
            trigger={(open) => (
              <WrappedButton
                onClick={open}
                content={messages.ProjectPage.createProjectButton.content}
              />
            )}
          />
        </Stack>
      </>
    </Stack>
  );
}
