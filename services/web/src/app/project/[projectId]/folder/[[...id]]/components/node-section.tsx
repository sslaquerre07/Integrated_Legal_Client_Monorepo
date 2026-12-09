"use client";
import { NodeDto } from "@repo/types";
import { messages } from "$src/i18n/messages";
import WrappedModal from "$src/app/components/wrapped-modal";
import CreateFileForm from "./create-file-form";
import WrappedButton from "$src/app/components/wrapped-button";
import CreateFolderForm from "./create-folder-form";
import { Stack } from "@mui/material";
import BackButton from "$src/app/components/back-button";
import { useParams } from "next/navigation";
import WrappedBreadcrumbs, {Crumb} from "$src/app/components/wrapped-breadcrumbs";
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
  const section_label = isFolderNodeSection
    ? messages.FileUpload.sections.folders
    : messages.FileUpload.sections.files;
  const { projectId, id } = useParams<ProjectHomeProps>();
  const folderId = id !== undefined ? id[0] : null;
  const isAtRootFolder = folderId ? false : true;

  const createFileModalTitle = messages.FileUpload.createFileModal.title;
  const createFolderModalTitle = messages.FileUpload.createFolderModal.title;
  const determineNavigationPath = (nodeId: string) => {
    if (isFolderNodeSection) {
      return `/project/${encodeURIComponent(projectId)}/folder/${encodeURIComponent(nodeId)}`;
    }
    return `/project/${encodeURIComponent(projectId)}/file/${encodeURIComponent(nodeId)}`;
  };

  const crumbs: Crumb[] = useSelector(selectPath(folderId)).map((path) => {
    return {
      name: path.name,
      href: path.id ? `/file-upload/${path.id}` : `/file-upload/`,
    };
  });

  return (
    <>
      <Stack className="flex flex-row items-center justify-between">
        <Stack className="flex flex-row items-center gap-5">
          {(isFolderNodeSection) && <BackButton goBackToWhere={isAtRootFolder ? "/" : undefined} />}
          <span className="whitespace-nowrap text-2xl font-semibold text-white">
            {section_label}
          </span>
        </Stack>
        {isFolderNodeSection ? (
          <>
            <WrappedBreadcrumbs crumbs={crumbs} />
            <Stack className="flex flex-row items-center gap-2">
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
      </Stack>
      <Stack direction="row" className="flex flex-wrap gap-4 py-4">
        {nodes.map((node) => (
          <NodeCard key={node.id} node={node} determineNavigationPath={determineNavigationPath} />
        ))}
      </Stack>
    </>
  );
}
