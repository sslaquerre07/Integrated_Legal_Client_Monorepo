import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { useDeleteCommentMutation } from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";
import CommentItem from "./comment-item";

jest.mock("$src/store/commentsApi/commentsApiSlice", () => ({
  useDeleteCommentMutation: jest.fn(),
}));

const mockUseDeleteCommentMutation =
  useDeleteCommentMutation as jest.Mock;
const mockDeleteComment = jest.fn();

describe("CommentItem", () => {
  beforeEach(() => {
    mockUseDeleteCommentMutation.mockReturnValue([
      mockDeleteComment,
      { isLoading: false },
    ]);
  });

  it("shows comment content and delete action", () => {
    renderWithProviders(
      <CommentItem
        comment={{
          id: "comment-1",
          page: 3,
          content: "Test comment",
          createdAt: new Date("2025-01-01T12:00:00Z"),
        }}
      />,
    );

    expect(screen.getByText("Test comment")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.Comments.deleteComment,
      }),
    );
    expect(mockDeleteComment).toHaveBeenCalledWith("comment-1");
  });
});
