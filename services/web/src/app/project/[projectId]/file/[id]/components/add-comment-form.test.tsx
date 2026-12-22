import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { useCreateCommentMutation } from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";
import AddCommentForm from "./add-comment-form";

jest.mock("$src/store/commentsApi/commentsApiSlice", () => ({
  useCreateCommentMutation: jest.fn(),
}));

const mockCreateComment = jest.fn();
const mockUseCreateCommentMutation =
  useCreateCommentMutation as jest.Mock;

describe("AddCommentForm", () => {
  beforeEach(() => {
    mockCreateComment.mockReset();
    mockCreateComment.mockReturnValue({
      unwrap: jest.fn().mockResolvedValue({}),
    });
    mockUseCreateCommentMutation.mockReturnValue([
      mockCreateComment,
      { isLoading: false },
    ]);
  });

  it("disables submission for empty and whitespace-only comments", () => {
    renderWithProviders(
      <AddCommentForm nodeId="node-1" pageNumber={3} />,
    );

    const addButton = screen.getByRole("button", {
      name: messages.Comments.addComment,
    });
    const input = screen.getByRole("textbox", {
      name: messages.Comments.newCommentLabel,
    });

    expect(addButton).toBeDisabled();
    fireEvent.change(input, { target: { value: "   " } });
    expect(addButton).toBeDisabled();
  });

  it("creates a trimmed comment without a client-created timestamp", () => {
    renderWithProviders(
      <AddCommentForm nodeId="node-1" pageNumber={3} />,
    );

    fireEvent.change(
      screen.getByRole("textbox", {
        name: messages.Comments.newCommentLabel,
      }),
      { target: { value: "  New comment  " } },
    );
    fireEvent.click(
      screen.getByRole("button", { name: messages.Comments.addComment }),
    );

    expect(mockCreateComment).toHaveBeenCalledWith({
      nodeId: "node-1",
      page: 3,
      content: "New comment",
    });
  });

  it("limits comment content to 250 characters", () => {
    renderWithProviders(
      <AddCommentForm nodeId="node-1" pageNumber={3} />,
    );

    const input = screen.getByRole("textbox", {
      name: messages.Comments.newCommentLabel,
    }) as HTMLTextAreaElement;
    expect(input.maxLength).toBe(250);
  });
});
