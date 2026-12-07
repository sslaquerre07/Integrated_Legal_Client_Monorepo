"use client";

import { Stack, Typography } from "@mui/material";
import BackButton from "$src/app/components/back-button";
import { useGetFileContentQuery } from "$src/store/nodesApi/nodesApiSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import { messages } from "$src/i18n/messages";
import { useParams } from "next/navigation";
import { FileViewProps } from "./page.types";

export default function FileViewPage() {
  const { projectId, id } = useParams<FileViewProps>();
  const { isError, error, isLoading } = useGetFileContentQuery({ projectId, id: id });

  const getStatusText = () => {
    if (isError)
      return `${messages.FileView.errorPrefix} ${getErrorMessage(error)}`;
    if (isLoading) return messages.FileView.loadingStatus;
    return messages.FileView.fileExists;
  };

  return (
    <Stack className="bg-company min-h-screen text-white p-8 flex flex-col gap-7">
      <BackButton />
      <Typography>
        {messages.FileView.placeholderPrefix} {id}
      </Typography>
      <Typography>{getStatusText()}</Typography>
    </Stack>
  );
}
