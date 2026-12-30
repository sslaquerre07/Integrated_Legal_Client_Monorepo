import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { makeStore } from "$src/store/store";
import { setVersionHistoryOpen } from "$src/store/versionHistoryState/versionHistoryStateSlice";
import { useGetFileVersionsQuery } from "$src/store/nodesApi/nodesApiSlice";
import { formatDateTime } from "$src/utils/general-helper";
import { messages } from "$src/i18n/messages";
import VersionHistoryPanel from "./version-history-panel";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useGetFileVersionsQuery: jest.fn(),
}));

const mockUseGetFileVersionsQuery = useGetFileVersionsQuery as jest.Mock;

const current = { id: "2", createdAt: "2023-08-23T00:45:00", isCurrent: true };
const older = { id: "1", createdAt: "1998-08-23T00:45:00", isCurrent: false };

describe("VersionHistoryPanel", () => {
  it("shows the title and only the current version", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ data: [older, current] });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    expect(mockUseGetFileVersionsQuery).toHaveBeenCalledWith("node-1");
    expect(
      screen.getByRole("heading", { name: messages.VersionHistory.title }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("August 23, 2023, 12:45AM")).toBeInTheDocument();
    expect(
      screen.getByText(messages.VersionHistory.currentVersion),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(formatDateTime(older.createdAt)),
    ).not.toBeInTheDocument();
  });

  it("selects the current version by default and keeps it selected on click", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ data: [current] });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    const card = screen.getByRole("button", {
      name: new RegExp(messages.VersionHistory.currentVersion),
    });
    expect(card).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(card);
    expect(card).toHaveAttribute("aria-pressed", "true");
  });

  it("closes when collapsed", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ data: [current] });
    const store = makeStore();
    store.dispatch(setVersionHistoryOpen(true));

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />, { store });
    fireEvent.click(
      screen.getByRole("button", { name: messages.VersionHistory.collapse }),
    );

    expect(store.getState().versionHistoryState.isVersionHistoryOpen).toBe(
      false,
    );
  });

  it("shows a loading state", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ isLoading: true });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("shows the error when versions fail to load", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({
      isError: true,
      error: { status: 404, data: { message: "file not found" } },
    });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    expect(
      screen.getByText(`${messages.VersionHistory.loadError} file not found`),
    ).toBeInTheDocument();
  });

  it("says so when there is no current version", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ data: [] });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    expect(
      screen.getByText(messages.VersionHistory.noVersions),
    ).toBeInTheDocument();
  });
});
