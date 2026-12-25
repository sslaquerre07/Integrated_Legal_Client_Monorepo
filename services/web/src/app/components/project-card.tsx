import { MoreVert as MoreVertIcon } from "@mui/icons-material";
import {
  Button,
  Card,
  CardActionArea,
  CardHeader,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { ProjectDto } from "@repo/types";
import Link from "next/link";
import { useState } from "react";
import WrappedDialog from "./wrapped-dialog";
import { messages } from "$src/i18n/messages";
import { RenameProjectForm, useRenameProjectForm } from "./rename-project-form";
import { notify } from "$src/utils/notify";
import { useDeleteProjectMutation } from "$src/store/projectsApi/projectsApiSlice";

type ProjectCardProps = {
  project: ProjectDto;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openRenameDialog, setOpenRenameDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const { form, formId } = useRenameProjectForm(project.name);
  const closeMenu = () => setAnchorEl(null);

  const [deleteProject] = useDeleteProjectMutation();

  const handleDeleteProject = async () => {
    const result = await deleteProject(project.id);
    if (result.error) {
      notify.error(messages.ProjectsPage.projectDeletedNotification.error);
    } else {
      notify.success(
        messages.ProjectsPage.projectDeletedNotification.success.replace(
          "{projectName}",
          project.name,
        ),
      );
    }
    setOpenDeleteDialog(false);
  };

  return (
    <>
      <Card
        sx={{
          height: "100%",
          "@media (hover: hover)": {
            "&:not(:hover, :has(:focus-visible)) .MuiCardHeader-action": {
              opacity: anchorEl ? 1 : 0,
            },
          },
        }}
      >
        <CardActionArea
          component={Link}
          href={`/project/${encodeURIComponent(project.id)}/folder`}
        >
          <CardHeader
            sx={{
              "& .MuiCardHeader-content": {
                minWidth: 0,
              },
            }}
            title={
              <Typography noWrap variant="body1">
                {project.name}
              </Typography>
            }
            action={
              <IconButton
                onClick={(e) => {
                  e.preventDefault();
                  setAnchorEl(e.currentTarget);
                }}
              >
                <MoreVertIcon />
              </IconButton>
            }
          />
        </CardActionArea>
      </Card>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            closeMenu();
            setOpenRenameDialog(true);
          }}
        >
          {messages.ProjectsPage.projectCard.renameAction}
        </MenuItem>
        <MenuItem
          onClick={() => {
            closeMenu();
            setOpenDeleteDialog(true);
          }}
        >
          {messages.ProjectsPage.projectCard.deleteAction}
        </MenuItem>
      </Menu>

      <WrappedDialog
        open={openRenameDialog}
        onClose={() => {
          setOpenRenameDialog(false);
          form.reset();
        }}
        title={messages.ProjectsPage.renameProjectModal.title}
        formControl={form.control}
        formId={formId}
        content={
          <RenameProjectForm
            projectId={project.id}
            form={form}
            formId={formId}
            onDone={() => {
              setOpenRenameDialog(false);
              notify.success(
                messages.ProjectsPage.projectRenamedNotification.message,
              );
            }}
          />
        }
      />

      <WrappedDialog
        open={openDeleteDialog}
        onClose={() => {
          setOpenDeleteDialog(false);
        }}
        title={messages.ProjectsPage.projectCard.deleteModal.title.replace(
          "{projectName}",
          project.name,
        )}
        content={
          <Typography>
            {messages.ProjectsPage.projectCard.deleteModal.content}
          </Typography>
        }
        actionButton={
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteProject}
          >
            {messages.ProjectsPage.projectCard.deleteModal.deleteButton}
          </Button>
        }
      />
    </>
  );
}
