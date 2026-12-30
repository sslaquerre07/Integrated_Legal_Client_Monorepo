"use client";
import { NodeDto } from "@repo/types";
import { messages } from "$src/i18n/messages";
import CreateFileForm, { useCreateFileForm } from "./create-file-form";
import { CreateFolderForm, useCreateFolderForm } from "./create-folder-form";
import { Button, Grid, Stack, Typography } from "@mui/material";
import BackButton from "$src/app/project/components/back-button";
import { useParams, useRouter } from "next/navigation";
import WrappedBreadcrumbs, {
  Crumb,
} from "$src/app/project/components/wrapped-breadcrumbs";
import { ProjectHomeProps } from "../page.types";
import NodeCard from "./node-card";
import { useSelector } from "react-redux";
import { selectPath } from "$src/store/nodesApi/selectors";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import WrappedButton from "$src/app/project/components/wrapped-button";
import { useState } from "react";

type NodeSectionProps = {
  isFolderNodeSection?: boolean; // Currently, we have 2 different sections - Files and Folder
  nodes: NodeDto[];
};

export default function NodeSection({
  isFolderNodeSection = false,
  nodes,
}: NodeSectionProps) {
  const [openCreateFolderDialog, setOpenCreateFolderDialog] = useState(false);
  const [openCreateFileDialog, setOpenCreateFileDialog] = useState(false);
  const { form: folderForm, formId: folderFormId } = useCreateFolderForm();
  const { form: fileForm, formId: fileFormId } = useCreateFileForm();
  const router = useRouter();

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

  const crumbs: Crumb[] = useSelector(selectPath(projectId, folderId)).map(
    (path) => {
      return {
        name: path.name,
        href: path.id
          ? `/project/${encodeURIComponent(projectId)}/folder/${encodeURIComponent(path.id)}`
          : `/project/${encodeURIComponent(projectId)}/folder`,
      };
    },
  );

  return (
    <>
      {isFolderNodeSection ? (
        <Stack direction="row" className="items-center justify-between gap-3">
          <Stack direction="row" className="items-center gap-3">
            <BackButton goBackToWhere="/project" />
            <WrappedBreadcrumbs crumbs={crumbs} />
          </Stack>
          <WrappedButton
            content={messages.DashboardPage.managePermissionsButton.content}
            onClick={() =>
              router.push(
                `/project/${encodeURIComponent(projectId)}/permissions`,
              )
            }
          />
        </Stack>
      ) : null}
      <Stack spacing={2}>
        <Typography variant="h6">{sectionLabel}</Typography>
        <Grid container spacing={2}>
          {nodes.map((node) => (
            <Grid key={node.id} size={{ xs: 12, sm: 6, md: 5, lg: 4, xl: 3 }}>
              <NodeCard
                key={node.id}
                node={node}
                determineNavigationPath={determineNavigationPath}
              />
            </Grid>
          ))}
        </Grid>
      </Stack>
      {isFolderNodeSection ? (
        <>
          <Stack
            component="footer"
            spacing={2}
            direction="row"
            className="fixed w-full p-8 bottom-0 left-0 z-10 justify-between"
          >
            <BackButton
              goBackToWhere="/project"
              text={messages.FoldersPage.backToDashboardButtonContent}
            />
            <Stack spacing={2} direction="row">
              <WrappedDialog
                open={openCreateFileDialog}
                onClose={() => {
                  setOpenCreateFileDialog(false);
                  fileForm.reset();
                }}
                title={createFileModalTitle}
                content={
                  <CreateFileForm
                    form={fileForm}
                    formId={fileFormId}
                    onDone={() => {
                      setOpenCreateFileDialog(false);
                    }}
                  />
                }
                formControl={fileForm.control}
                formId={fileFormId}
                trigger={
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      setOpenCreateFileDialog(true);
                    }}
                  >
                    {createFileModalTitle}
                  </Button>
                }
              />
              <WrappedDialog
                open={openCreateFolderDialog}
                onClose={() => {
                  setOpenCreateFolderDialog(false);
                  folderForm.reset();
                }}
                title={createFolderModalTitle}
                content={
                  <CreateFolderForm
                    form={folderForm}
                    formId={folderFormId}
                    onDone={() => {
                      setOpenCreateFolderDialog(false);
                    }}
                  />
                }
                formControl={folderForm.control}
                formId={folderFormId}
                trigger={
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      setOpenCreateFolderDialog(true);
                    }}
                  >
                    {createFolderModalTitle}
                  </Button>
                }
              />
            </Stack>
          </Stack>
        </>
      ) : null}
    </>
  );
}
