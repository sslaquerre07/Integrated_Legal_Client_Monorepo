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

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useGetFileContentQuery: jest.fn(),
  useGetFileVersionsQuery: jest.fn(),
}));

// The real viewer loads a WebAssembly PDF engine, which jsdom can't run.
// Its toolbar button is stood in for by one that runs the configured command.
jest.mock("@embedpdf/viewer-react", () => ({
  PDFViewer: ({
    appState,
    plugins,
  }: {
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
  }) => {
    const command = plugins.commands.commands.find(
      ({ id }) => id === "app:toggle-version-history",
    )!;
    return (
      <button
        type="button"
        aria-pressed={command.active({ appState })}
        onClick={() => command.run({ appState })}
      >
        {command.label}
      </button>
    );
  },
  ToolbarItem: () => null,
}));

describe("FileViewPage version history", () => {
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
