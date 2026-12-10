"use client";

import { useGetAllProjectsQuery } from "$src/store/projectsApi/projectsApiSlice";
import { messages } from "$src/i18n/messages";
import Loading from "./loading";
import { Card, CardActionArea, Link, Stack, Typography } from "@mui/material";

export default function Home() {
  const {
    data,
    isLoading,
    isError,
    error,
  } = useGetAllProjectsQuery();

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
              href={`/project/${project.id}/folder`}
              className="flex min-w-0 flex-1 items-center justify-start gap-3 self-stretch px-3 font-roboto-mono text-xl font-bold"
            >
              <span className="min-w-0 truncate" title={project.name}>
                {project.name}
              </span>
            </CardActionArea>
          </Card>
        ))}
      </div>
    </Stack>
  );
}
