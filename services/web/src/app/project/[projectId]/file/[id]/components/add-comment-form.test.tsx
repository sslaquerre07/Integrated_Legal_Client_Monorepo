import { fireEvent, screen, waitFor } from "@testing-library/react";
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

  it("creates a trimmed comment without a client-created timestamp", async () => {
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

    await waitFor(() =>
      expect(mockCreateComment).toHaveBeenCalledWith({
        nodeId: "node-1",
        page: 3,
        content: "New comment",
      }),
    );
  });

  it("alerts the user when adding a comment fails", async () => {
    const alertSpy = jest.spyOn(window, "alert").mockImplementation();
    mockCreateComment.mockReturnValue({
      unwrap: jest.fn().mockRejectedValue(new Error("Network unavailable")),
    });

    renderWithProviders(
      <AddCommentForm nodeId="node-1" pageNumber={3} />,
    );

    fireEvent.change(
      screen.getByRole("textbox", {
        name: messages.Comments.newCommentLabel,
      }),
      { target: { value: "New comment" } },
    );
    fireEvent.click(
      screen.getByRole("button", { name: messages.Comments.addComment }),
    );

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith(
        `${messages.Comments.addCommentError} Network unavailable`,
      ),
    );

    alertSpy.mockRestore();
  });

  it("keeps count of the characters while writing a comment", () => {
    renderWithProviders(
      <AddCommentForm nodeId="node-1" pageNumber={3} />,
    );

    expect(screen.getByText("Characters: 0/250")).toBeInTheDocument();
    fireEvent.change(
      screen.getByRole("textbox", {
        name: messages.Comments.newCommentLabel,
      }),
      { target: { value: "New comment" } },
    );
    expect(screen.getByText("Characters: 11/250")).toBeInTheDocument();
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
