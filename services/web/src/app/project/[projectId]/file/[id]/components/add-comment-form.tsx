"use client";

import { useState } from "react";
import { Button, Stack, TextField } from "@mui/material";
import { useCreateCommentMutation } from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";
import { getErrorMessage } from "$src/utils/general-helper";
import { COMMENT_MAX_LENGTH } from "$src/app/project/[projectId]/file/[id]/constants";
import CharacterCounter from "$src/app/project/[projectId]/file/[id]/components/character-counter";

interface AddCommentFormProps {
  nodeId: string;
  pageNumber: number;
}

export default function AddCommentForm({
  nodeId,
  pageNumber,
}: AddCommentFormProps) {
  const [content, setContent] = useState("");
  const [createComment, { isLoading }] = useCreateCommentMutation();

  const addComment = () => {
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    void createComment({
      nodeId,
      page: pageNumber,
      content: trimmedContent,
    })
      .unwrap()
      .then(() => setContent(""))
      .catch((error) => {
        window.alert(
          `${messages.Comments.addCommentError} ${getErrorMessage(error)}`,
        );
      });
  };

  return (
    <Stack className="gap-3">
      <TextField
        multiline
        minRows={2}
        maxRows={4}
        value={content}
        onChange={(event) => setContent(event.target.value)}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            void addComment();
          }
        }}
        slotProps={{ htmlInput: { maxLength: COMMENT_MAX_LENGTH } }}
        label={messages.Comments.newCommentLabel}
        disabled={isLoading}
      />
      <Stack direction="row" className="items-center justify-between gap-3">
        <CharacterCounter content={content} />
        <Button
          variant="outlined"
          onClick={() => void addComment()}
          disabled={isLoading || !content.trim()}
        >
          {messages.Comments.addComment}
        </Button>
      </Stack>
    </Stack>
  );
}
