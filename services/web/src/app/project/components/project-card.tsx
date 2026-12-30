import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";
import {
  Button,
  Card,
  CardActionArea,
  CardHeader,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { ProjectDto } from "@repo/types";
import Link from "next/link";
import { useState } from "react";
import WrappedDialog from "../../components/wrapped-dialog";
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

  return (
    <>
      <Card
        sx={{
          "@media (hover: hover)": {
            "&:not(:hover, :has(:focus-visible)) .MuiCardHeader-action": {
              opacity: anchorEl ? 1 : 0,
            },
          },
        }}
      >
        <CardActionArea
          disableRipple
          component={Link}
          href={`/project/${encodeURIComponent(project.id)}/folder`}
        >
          <CardHeader
            title={project.name}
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
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            {messages.ProjectsPage.projectCard.renameAction}
          </ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            closeMenu();
            setOpenDeleteDialog(true);
          }}
        >
          <ListItemIcon>
            <DeleteIcon color="error" fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            {messages.ProjectsPage.projectCard.deleteAction}
          </ListItemText>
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
            onClick={async () => {
              const result = await deleteProject(project.id);
              if (result.error) {
                notify.error(
                  messages.ProjectsPage.projectDeletedNotification.error,
                );
              } else {
                notify.success(
                  messages.ProjectsPage.projectDeletedNotification.success.replace(
                    "{projectName}",
                    project.name,
                  ),
                );
              }
              setOpenDeleteDialog(false);
            }}
          >
            {messages.ProjectsPage.projectCard.deleteModal.deleteButton}
          </Button>
        }
      />
    </>
  );
}
