"use client";

import { useState } from "react";
import { CircularProgress, IconButton, Stack, Typography } from "@mui/material";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import type { CommentDTO } from "@repo/types";
import { useDeleteCommentMutation } from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";
import CharacterCounter from "$src/app/project/[projectId]/file/[id]/components/character-counter";
import EditCommentForm from "$src/app/project/[projectId]/file/[id]/components/edit-comment-form";

interface CommentItemProps {
  comment: CommentDTO;
  isReloading: boolean;
  onUpdated: () => void;
}

export default function CommentItem({
  comment,
  isReloading,
  onUpdated,
}: CommentItemProps) {
  const [draft, setDraft] = useState<string>();
  const isEditing = draft !== undefined;
  const isViewing = !isEditing && !isReloading;
  const [deleteComment, { isLoading }] = useDeleteCommentMutation();
  const createdAt = new Date(comment.createdAt);
  const formattedCreatedAt = Number.isNaN(createdAt.getTime())
    ? messages.Comments.unknownDate
    : createdAt.toLocaleString();

  return (
    <Stack
      className="gap-2 rounded-lg p-4"
      sx={{
        backgroundColor: "#22313d",
        border: "1px solid rgba(255,255,255,.12)",
      }}
    >
      {isReloading && (
        <CircularProgress size="1.5rem" sx={{ color: "#2dd4bf" }} />
      )}
      {isEditing && (
        <EditCommentForm
          comment={comment}
          content={draft}
          onContentChange={setDraft}
          onUpdated={onUpdated}
          onClose={() => setDraft(undefined)}
        />
      )}
      {isViewing && (
        <Stack direction="row" className="items-start justify-between gap-3">
          <Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {comment.content}
          </Typography>
          <Stack direction="row" className="gap-1">
            <IconButton
              aria-label={messages.Comments.editComment}
              size="small"
              disabled={isLoading}
              onClick={() => setDraft(comment.content)}
              sx={{ color: "rgba(255,255,255,.65)", flexShrink: 0 }}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton
              aria-label={messages.Comments.deleteComment}
              size="small"
              disabled={isLoading}
              onClick={() => void deleteComment(comment.id)}
              sx={{ color: "rgba(255,255,255,.65)", flexShrink: 0 }}
            >
              <DeleteOutlinedIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      )}
      <Stack direction="row" className="justify-between gap-3">
        <Typography
          sx={{ color: "rgba(255,255,255,.65)", fontSize: ".75rem" }}
        >
          {formattedCreatedAt}
        </Typography>
        {isEditing && <CharacterCounter content={draft} />}
      </Stack>
    </Stack>
  );
}
