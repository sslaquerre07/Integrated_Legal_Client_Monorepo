"use client";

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
  const { data: threads, isLoading, isFetching } =
    useGetPageCommentsQuery(
      { id: nodeId, page: pageNumber ?? 0 },
      { skip: pageNumber === null },
    );

  return (
    <Stack
      component="aside"
      className="shrink-0 bg-company overflow-hidden"
      sx={{
        height: "100%",
        width: "32%",
        minWidth: "18rem",
        maxWidth: "28rem",
        borderLeft: "1px solid rgba(255,255,255,.15)",
      }}
    >
      <Stack
        direction="row"
        className="items-center justify-between px-5 py-4"
        sx={{ borderBottom: "1px solid rgba(255,255,255,.15)" }}
      >
        <Typography variant="h5" sx={{ fontFamily: "inherit", fontWeight: 700 }}>
          {messages.Comments.title} ({threads?.length ?? 0})
        </Typography>
      </Stack>

      <Stack className="flex-1 min-h-0 overflow-y-auto gap-3 p-4">
        {isLoading || isFetching ? (
          <CircularProgress size="1.5rem" sx={{ color: "#2dd4bf" }} />
        ) : threads?.length ? (
          threads.map((thread, threadIndex) =>
            thread.map((comment, commentIndex) => (
              <CommentItem
                key={`${threadIndex}-${commentIndex}-${String(comment.createdAt)}`}
                comment={comment}
              />
            )),
          )
        ) : (
          <Typography sx={{ color: "rgba(255,255,255,.65)" }}>
            {messages.Comments.noComments}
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
