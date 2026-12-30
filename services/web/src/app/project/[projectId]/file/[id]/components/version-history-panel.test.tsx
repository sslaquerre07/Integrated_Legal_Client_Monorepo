import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { makeStore } from "$src/store/store";
import { setVersionHistoryOpen } from "$src/store/versionHistoryState/versionHistoryStateSlice";
import { useGetFileVersionsQuery } from "$src/store/nodesApi/nodesApiSlice";
import { messages } from "$src/i18n/messages";
import VersionHistoryPanel from "./version-history-panel";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useGetFileVersionsQuery: jest.fn(),
}));

const mockUseGetFileVersionsQuery = useGetFileVersionsQuery as jest.Mock;

const current = { id: "2", createdAt: "2023-08-23T00:45:00", isCurrent: true };
const older = { id: "1", createdAt: "1998-08-23T00:45:00", isCurrent: false };

describe("VersionHistoryPanel", () => {
  it("lists every version and labels the current one", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ data: [current, older] });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    expect(mockUseGetFileVersionsQuery).toHaveBeenCalledWith("node-1");
    expect(
      screen.getByRole("heading", { name: messages.VersionHistory.title }),
    ).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("August 23, 2023, 12:45AM");
    expect(items[0]).toHaveTextContent(messages.VersionHistory.currentVersion);
    expect(items[1]).toHaveTextContent("August 23, 1998, 12:45AM");
    expect(items[1]).not.toHaveTextContent(
      messages.VersionHistory.currentVersion,
    );
  });

  it("starts on the current version and selects an older one when clicked", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ data: [current, older] });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    const currentCard = screen.getByRole("button", { name: /2023/ });
    const olderCard = screen.getByRole("button", { name: /1998/ });
    expect(currentCard).toHaveAttribute("aria-pressed", "true");
    expect(olderCard).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(olderCard);
    expect(olderCard).toHaveAttribute("aria-pressed", "true");
    expect(currentCard).toHaveAttribute("aria-pressed", "false");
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

  it("says so when there are no versions", () => {
    mockUseGetFileVersionsQuery.mockReturnValue({ data: [] });

    renderWithProviders(<VersionHistoryPanel nodeId="node-1" />);

    expect(
      screen.getByText(messages.VersionHistory.noVersions),
    ).toBeInTheDocument();
  });
});
