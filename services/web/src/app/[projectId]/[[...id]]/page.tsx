"use client";

import NodeSection from "$src/app/[projectId]/[[...id]]/components/node-section";
import HorizontalDivider from "$src/app/components/horizontal-divider";
import { useGetFolderStructureQuery } from "$src/store/nodesApi/nodesApiSlice";
import { useSelector } from "react-redux";
import { folderStructureArgs } from "$src/store/nodesApi/utils";
import { Stack } from "@mui/material";
import { selectFilesAndFolders } from "$src/store/nodesApi/selectors";
import Loading from "$src/app/loading";
import { notFound, useParams } from "next/navigation";
import { ProjectHomeProps } from "./page.types";

export default function FileUploadPage() {
  const { projectId, id } = useParams<ProjectHomeProps>();

  if (id && id.length > 1) notFound(); // 404 error if the user adds to the URL
  const folderId = id?.[0] ?? null;

  // TODO: Catch invalid UUID as 404 as well
  // TODO: Catch valid UUID but non-existent as 404 as well
  const { isLoading, isError, error } = useGetFolderStructureQuery(
    folderStructureArgs(projectId, folderId),
  );
  const { files, folders } = useSelector(selectFilesAndFolders(projectId, folderId));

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
