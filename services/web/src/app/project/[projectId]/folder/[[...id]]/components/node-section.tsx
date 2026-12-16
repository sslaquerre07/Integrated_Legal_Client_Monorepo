"use client";
import { NodeDto } from "@repo/types";
import { messages } from "$src/i18n/messages";
import WrappedModal from "$src/app/project/components/wrapped-modal";
import CreateFileForm from "./create-file-form";
import WrappedButton from "$src/app/project/components/wrapped-button";
import CreateFolderForm from "./create-folder-form";
import { Stack } from "@mui/material";
import BackButton from "$src/app/project/components/back-button";
import { useParams } from "next/navigation";
import WrappedBreadcrumbs, {Crumb} from "$src/app/project/components/wrapped-breadcrumbs";
import { ProjectHomeProps } from "../page.types";
import NodeCard from "./node-card";
import { useSelector } from "react-redux";
import { selectPath } from "$src/store/nodesApi/selectors";

type NodeSectionProps = {
  isFolderNodeSection?: boolean; // Currently, we have 2 different sections - Files and Folder
  nodes: NodeDto[];
};

export default function NodeSection({
  isFolderNodeSection = false,
  nodes,
}: NodeSectionProps) {
  const sectionLabel = isFolderNodeSection
    ? messages.FoldersPage.sections.folders
    : messages.FoldersPage.sections.files;
  const { projectId, id } = useParams<ProjectHomeProps>();
  const folderId = id !== undefined ? id[0] : null;

  const createFileModalTitle = messages.FoldersPage.createFileModal.title;
  const createFolderModalTitle = messages.FoldersPage.createFolderModal.title;
  const determineNavigationPath = (nodeId: string) => {
    if (isFolderNodeSection) {
      return `/project/${encodeURIComponent(projectId)}/folder/${encodeURIComponent(nodeId)}`;
    }
    return `/project/${encodeURIComponent(projectId)}/file/${encodeURIComponent(nodeId)}`;
  };

  const crumbs: Crumb[] = useSelector(
    selectPath(projectId, folderId),
  ).map((path) => {
    return {
      name: path.name,
      href: path.id
        ? `/project/${encodeURIComponent(projectId)}/folder/${encodeURIComponent(path.id)}`
        : `/project/${encodeURIComponent(projectId)}/folder`,
    };
  });

  return (
    <>
      {isFolderNodeSection ? (
        <Stack className="items-center">
          <WrappedBreadcrumbs crumbs={crumbs} />
        </Stack>
      ) : null}
      <Stack direction="row" className="flex flex-wrap gap-4">
        <span className="w-full text-xl font-semibold text-white">{sectionLabel}</span>
        {nodes.map((node) => (
          <NodeCard key={node.id} node={node} determineNavigationPath={determineNavigationPath} />
        ))}
      </Stack>
      {isFolderNodeSection ? (
        <>
          <Stack
            direction="row"
            className="fixed bottom-8 left-8 z-10 flex items-center gap-2"
          >
            <BackButton goBackToWhere="/project" />
            <span className="whitespace-nowrap text-lg font-semibold text-white">
              {messages.FoldersPage.backToDashboardButtonContent}
            </span>
          </Stack>
          <Stack
            direction="row"
            className="fixed bottom-8 right-8 z-10 flex items-center gap-2"
          >
            <WrappedModal
              title={createFileModalTitle}
              content={<CreateFileForm />}
              trigger={(open) => (
                <WrappedButton
                  onClick={open}
                  content={createFileModalTitle}
                />
              )}
            />
            <WrappedModal
              title={createFolderModalTitle}
              content={<CreateFolderForm />}
              trigger={(open) => (
                <WrappedButton
                  onClick={open}
                  content={createFolderModalTitle}
                />
              )}
            />
          </Stack>
        </>
      ) : null}
    </>
  );
}
