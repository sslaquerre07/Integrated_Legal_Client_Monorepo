import { MoreVert as MoreVertIcon } from "@mui/icons-material";
import {
  Card,
  CardActionArea,
  CardHeader,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import { ProjectDto } from "@repo/types";
import Link from "next/link";
import { useState } from "react";
import WrappedDialog from "./wrapped-dialog";
import { useDispatch } from "react-redux";
import { notify } from "$src/store/notify/notifySlice";
import { messages } from "$src/i18n/messages";
import { RenameProjectForm, useRenameProjectForm } from "./rename-project-form";

type ProjectCardProps = {
  project: ProjectDto;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openForm, setOpenForm] = useState(false);
  const { form, formId } = useRenameProjectForm(project.name);
  const dispatch = useDispatch();
  const closeMenu = () => setAnchorEl(null);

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
                  e.preventDefault(); // Prevent click from propagating through to the Link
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
            setOpenForm(true);
          }}
        >
          {messages.ProjectsPage.projectCard.renameAction}
        </MenuItem>
        <MenuItem onClick={closeMenu}>
          {messages.ProjectsPage.projectCard.deleteAction}
        </MenuItem>
      </Menu>

      <WrappedDialog
        open={openForm}
        onClose={() => {
          setOpenForm(false);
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
              setOpenForm(false);
              dispatch(
                notify({
                  message:
                    messages.ProjectsPage.projectRenamedNotification.message,
                  severity: "success",
                }),
              );
            }}
          />
        }
      />
    </>
  );
}
