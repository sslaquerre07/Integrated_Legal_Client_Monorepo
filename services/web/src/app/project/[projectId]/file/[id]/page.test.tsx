import { act, fireEvent, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import FileViewPage from "./page";
import { useGetFileContentQuery } from "$src/store/nodesApi/nodesApiSlice";
import { renderWithProviders } from "$src/test/utils/render";
import { mockRouter, mockUseParams } from "$src/test/mocks/next-navigation";
import { messages } from "$src/i18n/messages";
import { makeStore } from "$src/store/store";
import { setPageNumber } from "$src/store/pdfViewerState/pdfViewerStateSlice";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  ...jest.requireActual("$src/store/nodesApi/nodesApiSlice"),
  useGetFileContentQuery: jest.fn(),
}));

jest.mock("$src/store/commentsApi/commentsApiSlice", () => ({
  useGetPageCommentsQuery: jest.fn(() => ({
    data: [],
    isLoading: false,
    isFetching: false,
  })),
  useCreateCommentMutation: jest.fn(() => [
    jest.fn(),
    { isLoading: false },
  ]),
  useDeleteCommentMutation: jest.fn(() => [
    jest.fn(),
    { isLoading: false },
  ]),
}));

// The real viewer loads a WebAssembly PDF engine, which jsdom can't run.
jest.mock("@embedpdf/viewer-react", () => ({
  PDFViewer: ({
    src,
    children,
    appState,
  }: {
    src: string;
    children?: ReactNode;
    appState?: { toggleComments: () => void };
  }) => (
    <div data-testid="pdf-viewer" data-src={src}>
      <button type="button" onClick={appState?.toggleComments}>
        Comments
      </button>
      {children}
    </div>
  ),
  ToolbarItem: ({ id, children }: { id: string; children?: ReactNode }) => (
    <div data-testid={`toolbar-item-${id}`}>{children}</div>
  ),
}));

const mockUseGetFileContentQuery = useGetFileContentQuery as jest.Mock;

const fileId = "file-123";
const fileUrl = "blob:http://localhost/file-123";

async function renderPage(store = makeStore()) {
  mockUseParams.mockReturnValue({
    projectId: "project-1",
    id: fileId,
  });
  await act(async () => {
    renderWithProviders(
      <FileViewPage />,
      { store },
    );
  });
  return store;
}

describe("FileViewPage", () => {
  it("shows a loading state while the file is loading", async () => {
    mockUseGetFileContentQuery.mockReturnValue({ isLoading: true });

    await renderPage();

    expect(mockUseGetFileContentQuery).toHaveBeenCalledWith({
      id: fileId,
      projectId: "project-1",
    });
    expect(
      screen.getByText(messages.FileViewPage.loadingStatus),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("pdf-viewer")).not.toBeInTheDocument();
  });

  it("shows the error and a way back when the file fails to load", async () => {
    mockUseGetFileContentQuery.mockReturnValue({
      isLoading: false,
      isError: true,
      error: { status: 404, data: { message: "file not found" } },
    });

    await renderPage();

    expect(
      screen.getByText(`${messages.FileViewPage.errorPrefix} file not found`),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("pdf-viewer")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: messages.Components.backButton }),
    );
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it("opens the file in the viewer with a back button in its toolbar", async () => {
    mockUseGetFileContentQuery.mockReturnValue({
      isLoading: false,
      data: fileUrl,
    });

    await renderPage();

    expect(
      screen.queryByText(messages.FileViewPage.loadingStatus),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("pdf-viewer")).toHaveAttribute(
      "data-src",
      fileUrl,
    );
    const backButton = screen.getByRole("button", {
      name: messages.Components.backButton,
    });
    expect(screen.getByTestId("toolbar-item-back")).toContainElement(
      backButton,
    );

    fireEvent.click(backButton);
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it("opens the comments workflow for the active page", async () => {
    mockUseGetFileContentQuery.mockReturnValue({
      isLoading: false,
      data: fileUrl,
    });
    const store = makeStore();
    store.dispatch(setPageNumber(3));

    await renderPage(store);
    fireEvent.click(screen.getByRole("button", {
      name: messages.Comments.title,
    }));

    expect(
      screen.getByText(`${messages.Comments.title} (0)`),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", {
        name: messages.Comments.newCommentLabel,
      }),
    ).toBeInTheDocument();
  });
});
