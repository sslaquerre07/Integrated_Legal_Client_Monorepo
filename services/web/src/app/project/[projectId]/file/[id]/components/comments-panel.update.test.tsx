import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { renderWithProviders } from "$src/test/utils/render";
import { makeStore } from "$src/store/store";
import { setPageNumber } from "$src/store/pdfViewerState/pdfViewerStateSlice";
import { messages } from "$src/i18n/messages";
import { notify } from "$src/utils/notify";
import CommentsPanel from "$src/app/project/[projectId]/file/[id]/components/comments-panel";

const mockBaseQuery = jest.fn();

// Uses the real comments API slice, so refetching after an update is covered too
jest.mock("$src/store/baseApi", () => ({
  baseApi: jest
    .requireActual("@reduxjs/toolkit/query/react")
    .createApi({
      baseQuery: (request: unknown) => mockBaseQuery(request),
      tagTypes: ["Comment"],
      endpoints: () => ({}),
    }),
}));

jest.mock("$src/utils/notify", () => ({ notify: { error: jest.fn() } }));

async function saveEdit(updateError?: FetchBaseQueryError) {
  let content = "Original comment";
  mockBaseQuery.mockImplementation(async ({ method, body }) => {
    if (method === "PATCH") {
      if (updateError) return { error: updateError };
      content = body.content;
      return { data: null };
    }
    // Like a real request, slow enough for the loading state to show
    await new Promise((resolve) => setTimeout(resolve, 10));
    return {
      data: [
        [{ id: "comment-1", page: 3, content, createdAt: "2025-01-01T12:00:00Z" }],
      ],
    };
  });

  const store = makeStore();
  store.dispatch(setPageNumber(3));
  renderWithProviders(<CommentsPanel nodeId="node-1" />, { store });

  fireEvent.click(
    await screen.findByRole("button", { name: messages.Comments.editComment }),
  );
  fireEvent.change(
    screen.getByRole("textbox", { name: messages.Comments.editCommentLabel }),
    { target: { value: "  Edited comment  " } },
  );
  fireEvent.click(
    screen.getByRole("button", { name: messages.Comments.saveComment }),
  );
}

describe("CommentsPanel editing", () => {
  it("saves the trimmed edit and shows the updated comment", async () => {
    await saveEdit();

    expect(
      await screen.findByText("Edited comment", { ignore: "textarea" }),
    ).toBeInTheDocument();
    expect(mockBaseQuery).toHaveBeenCalledWith({
      url: "comments/update/comment-1",
      method: "PATCH",
      body: { content: "Edited comment" },
    });
    expect(
      screen.queryByRole("textbox", { name: messages.Comments.editCommentLabel }),
    ).not.toBeInTheDocument();
  });

  it.each<[string, FetchBaseQueryError, string]>([
    [
      "the server rejects it",
      { status: 500, data: { message: "Update failed" } },
      "Update failed",
    ],
    [
      "the user is offline",
      { status: "FETCH_ERROR", error: "TypeError: Failed to fetch" },
      messages.Components.networkError,
    ],
  ])("reports a failed update and keeps the edit when %s", async (_case, error, reason) => {
    await saveEdit(error);

    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith(
        `${messages.Comments.updateCommentError} ${reason}`,
      ),
    );
    // A refetch would start just after the failure and replace the open form
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(
      screen.getByRole("textbox", { name: messages.Comments.editCommentLabel }),
    ).toHaveValue("  Edited comment  ");
  });
});
