import { CommentDTO, CreateCommentDTO } from "@repo/types";
import { baseApi } from "../baseApi";

const commentsUrl = (path = "") => `comments${path}`;

export const commentsApiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPageComments: builder.query<
      CommentDTO[][],
      { id: string; version?: string; page: number }
    >({
      query: ({ id, version, page }) => ({
        url: commentsUrl(`/perPage/${encodeURIComponent(id)}`),
        params: { version, page },
      }),
      providesTags: (_result, _error, args) => [
        {
          type: "Comment",
          id: `${args.id}:${args.version ?? "current"}:${args.page}`,
        },
      ],
    }),
    createComment: builder.mutation<CommentDTO, CreateCommentDTO>({
      query: (comment) => ({
        url: commentsUrl("/create"),
        method: "POST",
        body: comment,
      }),
      invalidatesTags: (_result, _error, comment) => [
        {
          type: "Comment",
          id: `${comment.nodeId}:${comment.nodeVersion ?? "current"}:${comment.page}`,
        },
      ],
    }),
    updateComment: builder.mutation<
      CommentDTO | null,
      { id: string; content: string }
    >({
      query: ({ id, content }) => ({
        url: commentsUrl(`/update/${encodeURIComponent(id)}`),
        method: "PATCH",
        body: { content },
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["Comment"]), // does not refetch on failed req
    }),
    deleteComment: builder.mutation<boolean, string>({
      query: (id) => ({
        url: commentsUrl(`/delete/${encodeURIComponent(id)}`),
        method: "DELETE",
      }),
      invalidatesTags: ["Comment"],
    }),
  }),
});

export const {
  useGetPageCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} = commentsApiSlice;
