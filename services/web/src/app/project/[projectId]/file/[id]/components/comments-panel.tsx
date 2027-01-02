"use client";

import { useState } from "react";
import { CircularProgress, Stack, Typography } from "@mui/material";
import { useGetPageCommentsQuery } from "$src/store/commentsApi/commentsApiSlice";
import { useAppSelector } from "$src/store/hooks";
import AddCommentForm from "./add-comment-form";
import CommentItem from "./comment-item";
import { messages } from "$src/i18n/messages";

interface CommentsPanelProps {
  nodeId: string;
}

export default function CommentsPanel({ nodeId }: CommentsPanelProps) {
  const pageNumber = useAppSelector(
    (state) => state.pdfViewerState.pageNumber,
  );
  const { data: threads, currentData, isFetching, isError, refetch } =
    useGetPageCommentsQuery(
      { id: nodeId, page: pageNumber ?? 0 },
      { skip: pageNumber === null },
    );

  const isLoadingPage = isFetching && !currentData;

  const [reloadingIds, setReloadingIds] = useState<string[]>([]);
  const reloadComment = async (id: string) => {
    setReloadingIds((ids) => [...ids, id]);
    await refetch();
    setReloadingIds((ids) => ids.filter((reloadingId) => reloadingId !== id));
  };

  return (
    <Stack
      component="aside"
      className="h-full shrink-0 overflow-hidden border-x border-company bg-company-darkest"
      sx={{ width: "35%", minWidth: "18rem", maxWidth: "505px" }}
    >
      <Stack
        direction="row"
        className="items-center justify-between px-5 py-3"
        sx={{ borderBottom: "1px solid rgba(255,255,255,.15)" }}
      >
        <Typography variant="h5" sx={{ fontFamily: "inherit", fontWeight: 700 }}>
          {messages.Comments.title} ({threads?.length ?? 0})
        </Typography>
      </Stack>

      <Stack className="flex-1 min-h-0 overflow-y-auto gap-3 p-4">
        {isLoadingPage ? (
          <CircularProgress size="1.5rem" sx={{ color: "#2dd4bf" }} />
        ) : threads?.length ? (
          threads.map((thread) =>
            thread.map((comment) => (
              <CommentItem
                key={`${comment.id}`}
                comment={comment}
                isReloading={reloadingIds.includes(comment.id)}
                onUpdated={() => void reloadComment(comment.id)}
              />
            )),
          )
        ) : (
          <Typography sx={{ color: "rgba(255,255,255,.65)" }}>
            {isError ? messages.Comments.commentRetrievalError : messages.Comments.noComments}
          </Typography>
        )}
      </Stack>

      {pageNumber !== null && (
        <Stack
          className="gap-3 p-4"
          sx={{ borderTop: "1px solid rgba(255,255,255,.15)" }}
        >
          <AddCommentForm
            nodeId={nodeId}
            pageNumber={pageNumber}
          />
        </Stack>
      )}
    </Stack>
  );
}
