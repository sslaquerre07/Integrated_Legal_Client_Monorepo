"use client";

import { Button, Stack, TextField } from "@mui/material";
import type { CommentDTO } from "@repo/types";
import { useUpdateCommentMutation } from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";
import { getErrorMessage } from "$src/utils/general-helper";
import { notify } from "$src/utils/notify";
import { COMMENT_MAX_LENGTH } from "$src/app/project/[projectId]/file/[id]/constants";

interface EditCommentFormProps {
  comment: CommentDTO;
  content: string;
  onContentChange: (content: string) => void;
  onUpdated: () => void;
  onClose: () => void;
}

export default function EditCommentForm({
  comment,
  content,
  onContentChange,
  onUpdated,
  onClose,
}: EditCommentFormProps) {
  const [updateComment, { isLoading }] = useUpdateCommentMutation();

  const trimmedContent = content.trim();
  const isEmpty = trimmedContent === "";
  const isUnchanged = trimmedContent === comment.content;
  const canSave = !isLoading && !isEmpty && !isUnchanged;

  const saveComment = () => {
    if (!canSave) return;

    void updateComment({ id: comment.id, content: trimmedContent })
      .unwrap()
      .then(() => {
        onUpdated();
        onClose();
      })
      .catch((error) => {
        notify.error(
          `${messages.Comments.updateCommentError} ${getErrorMessage(error)}`,
        );
      });
  };

  return (
    <Stack className="gap-3">
      <TextField
        multiline
        autoFocus
        minRows={2}
        maxRows={4}
        value={content}
        onChange={(event) => onContentChange(event.target.value)}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            saveComment();
          }
        }}
        slotProps={{ htmlInput: { maxLength: COMMENT_MAX_LENGTH } }}
        label={messages.Comments.editCommentLabel}
        disabled={isLoading}
      />
      <Stack direction="row" className="justify-end gap-2">
        <Button variant="outlined" onClick={onClose} disabled={isLoading}>
          {messages.Comments.cancelEdit}
        </Button>
        <Button variant="outlined" onClick={saveComment} disabled={!canSave}>
          {messages.Comments.saveComment}
        </Button>
      </Stack>
    </Stack>
  );
}
