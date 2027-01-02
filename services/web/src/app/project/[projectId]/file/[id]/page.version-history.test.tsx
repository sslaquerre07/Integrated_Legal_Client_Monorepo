import { act, fireEvent, screen } from "@testing-library/react";
import FileViewPage from "./page";
import type { PDFViewerState } from "./config";
import {
  useGetFileContentQuery,
  useGetFileVersionsQuery,
} from "$src/store/nodesApi/nodesApiSlice";
import { renderWithProviders } from "$src/test/utils/render";
import { mockUseParams } from "$src/test/mocks/next-navigation";
import { messages } from "$src/i18n/messages";
import { makeStore } from "$src/store/store";
import { setPageNumber } from "$src/store/pdfViewerState/pdfViewerStateSlice";
import { useGetPageCommentsQuery } from "$src/store/commentsApi/commentsApiSlice";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useGetFileContentQuery: jest.fn(),
  useGetFileVersionsQuery: jest.fn(),
}));

jest.mock("$src/store/commentsApi/commentsApiSlice", () => ({
  useGetPageCommentsQuery: jest.fn(() => ({ data: [] })),
  useCreateCommentMutation: jest.fn(() => [jest.fn(), { isLoading: false }]),
  useUpdateCommentMutation: jest.fn(() => [jest.fn(), { isLoading: false }]),
  useDeleteCommentMutation: jest.fn(() => [jest.fn(), { isLoading: false }]),
}));

// The real viewer loads a WebAssembly PDF engine, which jsdom can't run.
// Its toolbar buttons are stood in for by ones that run the configured commands.
jest.mock("@embedpdf/viewer-react", () => ({
  PDFViewer: ({
    src,
    appState,
    plugins,
  }: {
    src: string;
    appState: PDFViewerState;
    plugins: {
      commands: {
        commands: {
          id: string;
          label: string;
          active: (context: { appState: PDFViewerState }) => boolean;
          run: (context: { appState: PDFViewerState }) => void;
        }[];
      };
    };
  }) => (
    <div data-testid="pdf-viewer" data-src={src}>
      {plugins.commands.commands.map(({ id, label, active, run }) => (
        <button
          key={id}
          type="button"
          aria-pressed={active({ appState })}
          onClick={() => run({ appState })}
        >
          {label}
        </button>
      ))}
    </div>
  ),
  ToolbarItem: () => null,
}));

const versions = [
  { id: "2", createdAt: "2023-08-23T00:45:00", isCurrent: true },
  { id: "1", createdAt: "1998-08-23T00:45:00", isCurrent: false },
];

async function openVersionHistory() {
  mockUseParams.mockReturnValue({ projectId: "project-1", id: "file-123" });
  (useGetFileVersionsQuery as jest.Mock).mockReturnValue({ data: versions });
  await act(async () => {
    renderWithProviders(<FileViewPage />);
  });
  fireEvent.click(
    screen.getByRole("button", { name: messages.VersionHistory.title }),
  );
}

describe("FileViewPage version history", () => {
  it("displays the file of the version the user selects", async () => {
    (useGetFileContentQuery as jest.Mock).mockImplementation(({ version }) => ({
      data: `blob:${version ?? "current"}`,
    }));
    await openVersionHistory();
    expect(screen.getByTestId("pdf-viewer")).toHaveAttribute(
      "data-src",
      "blob:current",
    );

    const olderVersion = screen.getByRole("button", { name: /1998/ });
    fireEvent.click(olderVersion);

    expect(screen.getByTestId("pdf-viewer")).toHaveAttribute(
      "data-src",
      "blob:1",
    );
    expect(olderVersion).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /2023/ })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("shows an error and lets the user go back when a version fails to load", async () => {
    // Like the real query, keeps the last file that loaded as its data
    (useGetFileContentQuery as jest.Mock).mockImplementation(({ version }) => ({
      data: "blob:current",
      isError: version === "1",
      error: { status: 404, data: { message: "version not found" } },
    }));
    await openVersionHistory();

    fireEvent.click(screen.getByRole("button", { name: /1998/ }));
    expect(
      screen.getByText(`${messages.FileViewPage.errorPrefix} version not found`),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("pdf-viewer")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /2023/ }));
    expect(screen.getByTestId("pdf-viewer")).toBeInTheDocument();
  });

  it("only keeps one of the comments and version history sidebars open", async () => {
    (useGetFileContentQuery as jest.Mock).mockReturnValue({ data: "blob:x" });
    await openVersionHistory();
    const historyHeading = { name: messages.VersionHistory.title };
    const commentsTitle = `${messages.Comments.title} (0)`;
    expect(screen.getByRole("heading", historyHeading)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: messages.Comments.title }),
    );
    expect(screen.getByText(commentsTitle)).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", historyHeading),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: messages.VersionHistory.title }),
    );
    expect(screen.getByRole("heading", historyHeading)).toBeInTheDocument();
    expect(screen.getByText(commentsTitle)).not.toBeVisible();
  });

  it("keeps unsaved comment text while version history is open", async () => {
    mockUseParams.mockReturnValue({ projectId: "project-1", id: "file-123" });
    (useGetFileContentQuery as jest.Mock).mockReturnValue({ data: "blob:x" });
    (useGetFileVersionsQuery as jest.Mock).mockReturnValue({ data: versions });
    (useGetPageCommentsQuery as jest.Mock).mockReturnValue({
      data: [
        [{ id: "1", page: 3, content: "Original", createdAt: new Date() }],
      ],
    });
    const store = makeStore();
    store.dispatch(setPageNumber(3));
    await act(async () => {
      renderWithProviders(<FileViewPage />, { store });
    });
    const clickButton = (name: string) =>
      fireEvent.click(screen.getByRole("button", { name }));
    const getInput = (name: string) => screen.getByRole("textbox", { name });

    clickButton(messages.Comments.title);
    clickButton(messages.Comments.editComment);
    fireEvent.change(getInput(messages.Comments.editCommentLabel), {
      target: { value: "Unsaved edit" },
    });
    fireEvent.change(getInput(messages.Comments.newCommentLabel), {
      target: { value: "Unsaved comment" },
    });

    clickButton(messages.VersionHistory.title);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    clickButton(messages.Comments.title);
    expect(getInput(messages.Comments.editCommentLabel)).toHaveValue(
      "Unsaved edit",
    );
    expect(getInput(messages.Comments.newCommentLabel)).toHaveValue(
      "Unsaved comment",
    );
  });

  it("opens from the toolbar, collapses from the panel and reopens", async () => {
    mockUseParams.mockReturnValue({ projectId: "project-1", id: "file-123" });
    (useGetFileContentQuery as jest.Mock).mockReturnValue({ data: "blob:x" });
    (useGetFileVersionsQuery as jest.Mock).mockReturnValue({ data: [] });
    await act(async () => {
      renderWithProviders(<FileViewPage />);
    });

    const toggle = screen.getByRole("button", {
      name: messages.VersionHistory.title,
    });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(useGetFileVersionsQuery).toHaveBeenCalledWith("file-123");
    expect(screen.getByRole("complementary")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: messages.VersionHistory.collapse }),
    );
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(screen.getByRole("complementary")).toBeInTheDocument();
  });
});
