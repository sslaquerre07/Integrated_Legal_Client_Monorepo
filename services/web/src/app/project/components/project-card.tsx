"use client";

import { useState, type MouseEvent } from "react";
import Card from "@mui/material/Card";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import EditIcon from "@mui/icons-material/Edit";
import { CardActionArea } from "@mui/material";
import { ProjectDto } from "@repo/types";
import Link from "next/link";
import { messages } from "$src/i18n/messages";
import WrappedModal from "$src/app/components/wrapped-modal";
import RenameProjectForm from "$src/app/project/components/rename-project-form";

type Point = { top: number; left: number };

type ProjectCardProps = {
  project: ProjectDto;
};

export default function ProjectCard({ project }: ProjectCardProps) {
  const [menuAt, setMenuAt] = useState<Point | null>(null);

  const handleContextMenu = (e: MouseEvent<HTMLElement>) => {
    e.preventDefault(); // Stop the browser's own menu
    // The keyboard (Shift+F10 or the Menu key) fires a menu too, but at 0,0
    // So we anchor to the card's corner in that case.
    const fromKeyboard = e.clientX === 0 && e.clientY === 0;
    const box = e.currentTarget.getBoundingClientRect();
    setMenuAt(
      menuAt !== null
        ? null // A second right-click while it's open closes it
        : fromKeyboard
          ? { top: box.top + 8, left: box.left + 8 }
          : { top: e.clientY, left: e.clientX },
    );
  };

  const close = () => setMenuAt(null);

  return (
    <WrappedModal
      title={messages.ProjectPage.renameProjectModal.title}
      content={<RenameProjectForm id={project.id} initialName={project.name} />}
      trigger={(open) => (
        <>
          <Card
            onContextMenu={handleContextMenu}
            tabIndex={0}
            sx={{ cursor: "context-menu" }}
            key={project.id}
            className="flex h-24 items-center whitespace-nowrap rounded-lg bg-white/5 text-white"
          >
            <CardActionArea
              component={Link}
              href={`/project/${encodeURIComponent(project.id)}/folder`}
              className="flex min-w-0 flex-1 items-center justify-start gap-3 self-stretch px-3 font-roboto-mono text-xl font-bold"
            >
              <span className="min-w-0 truncate" title={project.name}>
                {project.name}
              </span>
            </CardActionArea>
          </Card>

          <Menu
            open={menuAt !== null}
            onClose={close}
            anchorReference="anchorPosition"
            anchorPosition={menuAt ?? undefined}
            // Also catch a right-click on the backdrop, so the native menu
            // doesn't appear on top of ours
            slotProps={{
              root: {
                onContextMenu: (e: MouseEvent) => {
                  e.preventDefault();
                  close();
                },
              },
            }}
          >
            <MenuItem
              onClick={() => {
                close();
                open();
              }}
            >
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                {messages.ProjectPage.projectCard.renameAction}
              </ListItemText>
            </MenuItem>
          </Menu>
        </>
      )}
    />
  );
}
