"use client";

import { useParams } from "next/navigation";
import {
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import BackButton from "$src/app/project/components/back-button";
import AddUserDialog from "./components/add-user-dialog";
import RevokeUserDialog from "./components/revoke-user-dialog";
import { useGetProjectPermissionsQuery } from "$src/store/projectPermissionsApi/projectPermissionsApiSlice";
import type { ProjectHomeProps } from "../folder/[[...id]]/page.types";
import { messages } from "$src/i18n/messages";

export default function ProjectPermissionsPage() {
  const { projectId } = useParams<ProjectHomeProps>();
  const {
    data: users = [],
    isLoading,
    isError,
  } = useGetProjectPermissionsQuery(projectId);

  if (isError) throw new Error(messages.FoldersPage.permissions.loadError);

  return (
    <Stack className="bg-company min-h-screen gap-6 p-8 text-white">
      <Stack direction="row" className="items-center justify-between gap-3">
        <Stack direction="row" className="items-center gap-3">
          <BackButton goBackToWhere={`/project/${encodeURIComponent(projectId)}/folder`} />
          <Typography variant="h5" component="h1" className="font-bold">
            {messages.FoldersPage.permissions.title}
          </Typography>
        </Stack>
        <AddUserDialog projectId={projectId} existingUsers={users} />
      </Stack>

      {isLoading ? (
        <Stack className="items-center justify-center py-16">
          <CircularProgress
            aria-label={messages.FoldersPage.permissions.loading}
          />
        </Stack>
      ) : (
        <Stack className="gap-3">
          <Typography variant="h6" component="h2" className="font-bold">
            {messages.FoldersPage.permissions.authenticatedUsers}
          </Typography>
          {users.map((user) => (
            <Stack
              key={user.id}
              direction="row"
              className="items-center justify-between gap-3 rounded-lg bg-white/5 px-4 py-3 font-roboto-mono"
            >
              <Typography>{user.email}</Typography>
              <RevokeUserDialog
                projectId={projectId}
                userId={user.id}
                email={user.email}
              />
            </Stack>
          ))}
          {users.length === 0 ? (
            <Typography className="text-white/70">
              {messages.FoldersPage.permissions.empty}
            </Typography>
          ) : null}
        </Stack>
      )}
    </Stack>
  );
}
