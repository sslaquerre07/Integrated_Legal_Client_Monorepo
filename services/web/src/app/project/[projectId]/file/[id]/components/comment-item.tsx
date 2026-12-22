"use client";

import { IconButton, Stack, Typography } from "@mui/material";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import type { CommentDTO } from "@repo/types";
import { useDeleteCommentMutation } from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";

interface CommentItemProps {
  comment: CommentDTO;
}

export default function CommentItem({ comment }: CommentItemProps) {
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
      <Stack direction="row" className="items-start justify-between gap-3">
        <Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {comment.content}
        </Typography>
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
      <Typography
        sx={{ color: "rgba(255,255,255,.65)", fontSize: ".75rem" }}
      >
        {formattedCreatedAt}
      </Typography>
    </Stack>
  );
}
