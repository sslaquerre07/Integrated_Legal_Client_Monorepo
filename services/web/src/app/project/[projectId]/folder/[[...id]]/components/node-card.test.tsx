import { fireEvent, screen, waitFor } from "@testing-library/react";
import NodeCard from "./node-card";
import { NodeDto } from "@repo/types";
import { makeStore } from "$src/store/store";
import {
  useDeleteNodeMutation,
  useRenameNodeMutation,
} from "$src/store/nodesApi/nodesApiSlice";
import {
  rootFileMockData,
  rootFolderMockData,
} from "$src/test/fixtures/node-test-data";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";

// Keep the real API slice for the store, but replace the mutation hook so the
// test verifies the component's request without possibility of making a network call
jest.mock("$src/store/nodesApi/nodesApiSlice", () => {
  const actual = jest.requireActual("$src/store/nodesApi/nodesApiSlice");
  return {
    ...actual,
    useDeleteNodeMutation: jest.fn(),
    useRenameNodeMutation: jest.fn(),
  };
});

describe("NodeCard", () => {
  const deleteNodeMutation = jest.fn();
  const renameNodeMutation = jest.fn();

  beforeEach(() => {
    deleteNodeMutation.mockReset();
    renameNodeMutation.mockReset();
    renameNodeMutation.mockResolvedValue({
      data: { id: rootFileMockData.id },
    });
    // RTK Query hooks return the trigger function as the first tuple item.
    (useDeleteNodeMutation as jest.Mock).mockReturnValue([deleteNodeMutation]);
    (useRenameNodeMutation as jest.Mock).mockReturnValue([renameNodeMutation]);
  });

  const renderNodeCard = (node: NodeDto) => {
    const store = makeStore();
    const determineNavigationPath = (nodeId: string) =>
      nodeId === rootFolderMockData.id
        ? `/project/project-1/folder/${nodeId}`
        : `/project/project-1/file/${nodeId}`;
    return renderWithProviders(
      <NodeCard
        node={node}
        determineNavigationPath={determineNavigationPath}
      />,
      { store },
    );
  };

  it("renders folder and file content with the appropriate icon", () => {
    const { rerender } = renderNodeCard(rootFolderMockData);

    expect(screen.getByText(rootFolderMockData.name)).toBeInTheDocument();
    expect(screen.getByTestId("FolderIcon")).toBeInTheDocument();

    rerender(
      <NodeCard
        node={rootFileMockData}
        determineNavigationPath={(nodeId) =>
          `/project/project-1/file/${nodeId}`
        }
      />,
    );

    expect(screen.getByText(rootFileMockData.name)).toBeInTheDocument();
    expect(screen.queryByTestId("FolderIcon")).not.toBeInTheDocument();
  });

  it("deletes the node when the delete button is clicked", () => {
    renderNodeCard(rootFileMockData);

    fireEvent.click(
      screen.getByRole("button", { name: messages.FoldersPage.nodeCard.delete }),
    );

    expect(deleteNodeMutation).toHaveBeenCalledWith(rootFileMockData.id);
  });

  it("renames the node", async () => {
    renderNodeCard(rootFileMockData);

    fireEvent.click(
      screen.getByRole("button", { name: messages.FoldersPage.nodeCard.rename }),
    );
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "  Renamed File  " },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.renameNodeModal.form.submitButtonContent,
      }),
    );

    await waitFor(() => {
      expect(renameNodeMutation).toHaveBeenCalledWith({
        id: rootFileMockData.id,
        name: "Renamed File",
      });
    });
  });

  it("links folder content to its route", () => {
    renderNodeCard(rootFolderMockData);

    expect(
      screen.getByRole("link", { name: rootFolderMockData.name }),
    ).toHaveAttribute(
      "href",
      `/project/project-1/folder/${rootFolderMockData.id}`,
    );
  });
});
