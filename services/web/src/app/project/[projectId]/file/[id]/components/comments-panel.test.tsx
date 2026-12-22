import { screen } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { makeStore } from "$src/store/store";
import { setPageNumber } from "$src/store/pdfViewerState/pdfViewerStateSlice";
import { useGetPageCommentsQuery } from "$src/store/commentsApi/commentsApiSlice";
import { messages } from "$src/i18n/messages";
import CommentsPanel from "./comments-panel";

jest.mock("$src/store/commentsApi/commentsApiSlice", () => ({
  useGetPageCommentsQuery: jest.fn(),
  useCreateCommentMutation: jest.fn(() => [
    jest.fn(),
    { isLoading: false },
  ]),
  useDeleteCommentMutation: jest.fn(() => [
    jest.fn(),
    { isLoading: false },
  ]),
}));

const mockUseGetPageCommentsQuery =
  useGetPageCommentsQuery as jest.Mock;

describe("CommentsPanel", () => {
  it("shows the number of comments on the selected page", () => {
    const store = makeStore();
    store.dispatch(setPageNumber(3));
    mockUseGetPageCommentsQuery.mockReturnValue({
      data: [
        [{ id: "1", page: 3, content: "One", createdAt: new Date() }],
        [{ id: "2", page: 3, content: "Two", createdAt: new Date() }],
      ],
      isLoading: false,
      isFetching: false,
    });

    renderWithProviders(<CommentsPanel nodeId="node-1" />, { store });

    expect(
      screen.getByText(`${messages.Comments.title} (2)`),
    ).toBeInTheDocument();
  });
});
