"use client";

import { useState } from "react";
import { Stack, TextField } from "@mui/material";
import { useCreateCommentMutation } from "$src/store/commentsApi/commentsApiSlice";
import WrappedButton from "$src/app/components/wrapped-button";
import { messages } from "$src/i18n/messages";

const COMMENT_MAX_LENGTH = 250;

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

  const addComment = async () => {
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    await createComment({
      nodeId,
      page: pageNumber,
      content: trimmedContent,
    }).unwrap();
    setContent("");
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
        sx={{
          "& .MuiOutlinedInput-root": {
            color: "white",
            fontFamily: "var(--font-roboto-mono)",
            backgroundColor: "#22313d",
          },
          "& .MuiInputLabel-root": {
            color: "rgba(255,255,255,.65)",
          },
        }}
      />
      <Stack direction="row" className="justify-end">
        <WrappedButton
          content={messages.Comments.addComment}
          onClick={() => void addComment()}
          disabled={isLoading || !content.trim()}
        />
      </Stack>
    </Stack>
  );
}
