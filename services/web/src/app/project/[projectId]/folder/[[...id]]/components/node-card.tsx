"use client";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import FolderIcon from "@mui/icons-material/Folder";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import { useDeleteNodeMutation } from "$src/store/nodesApi/nodesApiSlice";
import { NodeDto } from "@repo/types";
import { Stack } from "@mui/material";
import WrappedModal from "$src/app/project/components/wrapped-modal";
import RenameNodeForm from "./rename-node-form";
import { messages } from "$src/i18n/messages";
import DriveFileRenameOutlineIcon from "@mui/icons-material/DriveFileRenameOutline";
import Link from "next/link";

type NodeCardProps = {
  node: NodeDto;
  determineNavigationPath: (nodeId: string) => string;
};

export default function NodeCard({ node, determineNavigationPath }: NodeCardProps) {
  const { id, isFolder, name: content } = node;
  const [deleteNodesMutation] = useDeleteNodeMutation();

  function handleDeleteNode() {
    deleteNodesMutation(id);
  }

  return (
    <Card className="flex items-center whitespace-nowrap rounded-lg bg-white/5 text-white">
      <CardActionArea
        component={Link}
        href={determineNavigationPath(id)}
        className="flex min-w-0 flex-1 items-center justify-start gap-3 self-stretch py-4 pl-3 pr-3 font-roboto-mono text-xl font-bold"
      >
        {isFolder ? <FolderIcon fontSize="large" /> : undefined}
        <span className="min-w-0 truncate" title={content}>
          {content}
        </span>
      </CardActionArea>

      <Stack direction="row" className="flex shrink-0 gap-2 pr-3">
        <WrappedModal
          title={`${messages.FoldersPage.renameNodeModal.title} ${content}`}
          content={<RenameNodeForm id={id} initialName={content} />}
          trigger={(open) => (
            <IconButton
              aria-label={messages.FoldersPage.nodeCard.rename}
              size="large"
              className="h-12 w-12 rounded-lg bg-teal-400/5 text-white"
              onClick={open}
            >
              <DriveFileRenameOutlineIcon />
            </IconButton>
          )}
        />
        <IconButton
          aria-label={messages.FoldersPage.nodeCard.delete}
          size="large"
          className="h-12 w-12 rounded-lg bg-teal-400/5 text-white"
          onClick={handleDeleteNode}
        >
          <CloseIcon />
        </IconButton>
      </Stack>
    </Card>
  );
}
