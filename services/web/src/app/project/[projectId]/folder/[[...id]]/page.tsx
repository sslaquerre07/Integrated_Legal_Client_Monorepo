"use client";

import { useGetFolderStructureQuery } from "$src/store/nodesApi/nodesApiSlice";
import { useSelector } from "react-redux";
import { folderStructureArgs } from "$src/store/nodesApi/utils";
import { Divider, Stack } from "@mui/material";
import { selectFilesAndFolders } from "$src/store/nodesApi/selectors";
import Loading from "$src/app/loading";
import { notFound, useParams } from "next/navigation";
import { ProjectHomeProps } from "./page.types";
import NodeSection from "./components/node-section";

export default function FoldersPage() {
  const { projectId, id } = useParams<ProjectHomeProps>();

  if (id && id.length > 1) notFound(); // 404 error if the user adds to the URL
  const folderId = id?.[0] ?? null;

  // TODO: Catch invalid UUID as 404 as well
  // TODO: Catch valid UUID but non-existent as 404 as well
  const { isLoading, isError, error } = useGetFolderStructureQuery(
    folderStructureArgs(projectId, folderId),
  );
  const { files, folders } = useSelector(
    selectFilesAndFolders(projectId, folderId),
  );

  if (isError) throw error;
  if (isLoading) return <Loading />;

  return (
    <Stack spacing={4} className="p-page" divider={<Divider />}>
      <NodeSection isFolderNodeSection nodes={folders} />
      <NodeSection nodes={files} />
    </Stack>
  );
}
