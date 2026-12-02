"use client";

import NodeSection from "$src/app/file-upload/components/node-section";
import HorizontalDivider from "$src/app/components/horizontal-divider";
import { useGetFolderStructureQuery } from "$src/store/nodesApi/nodesApiSlice";
import { useSelector } from "react-redux";
import { folderStructureArgs } from "$src/utils/node-helper";
import { Stack } from "@mui/material";
import { selectFilesAndFolders } from "$src/store/nodesApi/selectors";
import { use } from "react";
import Loading from "$src/app/loading";
import { notFound } from "next/navigation";

type FileUploadPageProps = {
  params: Promise<{ id?: string[] }>;
};

export default function FileUploadPage({ params }: FileUploadPageProps) {
  const { id } = use(params);

  if (id && id.length > 1) notFound(); // 404 error if the user adds to the URL
  const folderId = id?.[0] ?? null;

  // TODO: Catch invalid UUID as 404 as well
  // TODO: Catch valid UUID but non-existent as 404 as well
  const { isLoading, isError, error } = useGetFolderStructureQuery(
    folderStructureArgs(folderId),
  );
  const { files, folders } = useSelector(selectFilesAndFolders(folderId));

  if (isError) throw error;
  if (isLoading) return <Loading />;

  return (
    <Stack className="bg-company min-h-screen text-white p-8 flex flex-col gap-7">
      <NodeSection isFolderNodeSection nodes={folders} />
      <HorizontalDivider />
      <NodeSection nodes={files} />
    </Stack>
  );
}
