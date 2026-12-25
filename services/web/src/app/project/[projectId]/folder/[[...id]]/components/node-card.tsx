"use client";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import FolderIcon from "@mui/icons-material/Folder";
import IconButton from "@mui/material/IconButton";
import { useDeleteNodeMutation } from "$src/store/nodesApi/nodesApiSlice";
import { NodeDto } from "@repo/types";
import { Button, CardHeader, Menu, MenuItem, Typography } from "@mui/material";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import RenameNodeForm, { useRenameNodeForm } from "./rename-node-form";
import { messages } from "$src/i18n/messages";
import Link from "next/link";
import { MoreVert as MoreVertIcon } from "@mui/icons-material";
import { useState } from "react";
import { notify } from "$src/utils/notify";

type NodeCardProps = {
  node: NodeDto;
  determineNavigationPath: (nodeId: string) => string;
};

export default function NodeCard({
  node,
  determineNavigationPath,
}: NodeCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openRenameDialog, setOpenRenameDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const { id, isFolder, name: content } = node;
  const { form, formId } = useRenameNodeForm(content);
  const [deleteNode] = useDeleteNodeMutation();
  const closeMenu = () => setAnchorEl(null);

  async function handleDeleteNode() {
    const result = await deleteNode(id);
    if (result.error) {
      notify.error(messages.FoldersPage.nodeCard.deleteNotification.error);
    } else {
      notify.success(
        messages.FoldersPage.nodeCard.deleteNotification.success.replace(
          "{nodeName}",
          content,
        ),
      );
    }
    setOpenDeleteDialog(false);
  }

  return (
    <>
      <Card
        className="flex items-center whitespace-nowrap h-full w-full"
        sx={{
          "@media (hover: hover)": {
            "&:not(:hover, :has(:focus-visible)) .MuiCardHeader-action": {
              opacity: anchorEl ? 1 : 0,
            },
          },
        }}
      >
        <CardActionArea component={Link} href={determineNavigationPath(id)}>
          <CardHeader
            avatar={isFolder ? <FolderIcon /> : undefined}
            sx={{
              "& .MuiCardHeader-content": {
                minWidth: 0,
              },
            }}
            title={
              <Typography noWrap variant="body1">
                {content}
              </Typography>
            }
            action={
              <IconButton
                aria-label={messages.FoldersPage.nodeCard.menuButton.replace(
                  "{nodeName}",
                  content,
                )}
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
          {messages.FoldersPage.nodeCard.rename}
        </MenuItem>
        <MenuItem
          onClick={() => {
            closeMenu();
            setOpenDeleteDialog(true);
          }}
        >
          {messages.FoldersPage.nodeCard.delete}
        </MenuItem>
      </Menu>

      <WrappedDialog
        open={openRenameDialog}
        onClose={() => {
          setOpenRenameDialog(false);
          form.reset();
        }}
        title={`${messages.FoldersPage.renameNodeModal.title.replace("{nodeName}", content)}`}
        formControl={form.control}
        formId={formId}
        content={
          <RenameNodeForm
            nodeId={id}
            form={form}
            formId={formId}
            onDone={() => {
              setOpenRenameDialog(false);
              notify.success(
                messages.FoldersPage.nodeCard.renameNotification.success,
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
        title={messages.FoldersPage.nodeCard.deleteModal.title}
        content={
          <Typography>
            {messages.FoldersPage.nodeCard.deleteModal.content.replace(
              "{nodeName}",
              content,
            )}
          </Typography>
        }
        actionButton={
          <Button variant="contained" color="error" onClick={handleDeleteNode}>
            {messages.FoldersPage.nodeCard.deleteModal.deleteButton}
          </Button>
        }
      />
    </>
  );
}
