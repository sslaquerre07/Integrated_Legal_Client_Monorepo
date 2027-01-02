import { fireEvent, screen } from "@testing-library/react";
import { commentMockData } from "$src/test/fixtures/comment-test-data";
import { renderWithProviders } from "$src/test/utils/render";
import {
  useDeleteCommentMutation,
  useUpdateCommentMutation,
} from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";
import CommentItem from "./comment-item";

jest.mock("$src/store/commentsApi/commentsApiSlice", () => ({
  useDeleteCommentMutation: jest.fn(),
  useUpdateCommentMutation: jest.fn(),
}));

const mockUseDeleteCommentMutation =
  useDeleteCommentMutation as jest.Mock;
const mockDeleteComment = jest.fn();
const mockUpdateComment = jest.fn();

function renderCommentItem() {
  renderWithProviders(
    <CommentItem
      comment={commentMockData}
      isReloading={false}
      onUpdated={jest.fn()}
    />,
  );
}

function openEditForm() {
  renderCommentItem();
  fireEvent.click(
    screen.getByRole("button", { name: messages.Comments.editComment }),
  );
  return {
    input: screen.getByRole("textbox", {
      name: messages.Comments.editCommentLabel,
    }),
    saveButton: screen.getByRole("button", {
      name: messages.Comments.saveComment,
    }),
  };
}

describe("CommentItem", () => {
  beforeEach(() => {
    mockUseDeleteCommentMutation.mockReturnValue([
      mockDeleteComment,
      { isLoading: false },
    ]);
    (useUpdateCommentMutation as jest.Mock).mockReturnValue([
      mockUpdateComment,
      { isLoading: false },
    ]);
  });

  it("shows comment content and delete action", () => {
    renderCommentItem();

    expect(screen.getByText("Test comment")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.Comments.deleteComment,
      }),
    );
    expect(mockDeleteComment).toHaveBeenCalledWith("comment-1");
  });

  it("only allows saving content that is filled in and changed", () => {
    const { input, saveButton } = openEditForm();

    expect(input).toHaveValue("Test comment");
    expect(saveButton).toBeDisabled();
    fireEvent.change(input, { target: { value: "   " } });
    expect(saveButton).toBeDisabled();
    fireEvent.change(input, { target: { value: "Edited comment" } });
    expect(saveButton).toBeEnabled();
  });

  it("keeps count of the characters while editing", () => {
    const { input } = openEditForm();

    expect(screen.getByText("Characters: 12/250")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "Edited" } });
    expect(screen.getByText("Characters: 6/250")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: messages.Comments.cancelEdit }),
    );
    expect(screen.queryByText(/Characters:/)).not.toBeInTheDocument();
  });

  it("keeps the original comment when editing is cancelled", () => {
    const { input } = openEditForm();

    fireEvent.change(input, { target: { value: "Edited comment" } });
    fireEvent.click(
      screen.getByRole("button", { name: messages.Comments.cancelEdit }),
    );

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByText("Test comment")).toBeInTheDocument();
    expect(mockUpdateComment).not.toHaveBeenCalled();
  });
});
