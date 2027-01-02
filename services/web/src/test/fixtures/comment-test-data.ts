import type { CommentDTO } from "@repo/types";

export const commentMockData: CommentDTO = {
  id: "comment-1",
  page: 3,
  content: "Test comment",
  createdAt: new Date("2025-01-01T12:00:00Z"),
};
