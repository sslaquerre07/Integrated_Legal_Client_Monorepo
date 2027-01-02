import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import NodeCard from "./node-card";
import { NodeDto } from "@repo/types";
import {
  useDeleteNodeMutation,
  useRenameNodeMutation,
} from "$src/store/nodesApi/nodesApiSlice";
import {
  rootFileMockData,
  rootFolderMockData,
} from "$src/test/fixtures/node-test-data";
import { projectMockData } from "$src/test/fixtures/project-test-data";
import { messages } from "$src/i18n/messages";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useDeleteNodeMutation: jest.fn(),
  useRenameNodeMutation: jest.fn(),
}));

describe("NodeCard", () => {
  const deleteNodeMutation = jest.fn();
  const renameNodeMutation = jest.fn();

  beforeEach(() => {
    deleteNodeMutation.mockResolvedValue({ data: undefined });
    renameNodeMutation.mockResolvedValue({
      data: { id: rootFileMockData.id },
    });
    // RTK Query hooks return the trigger function as the first tuple item.
    (useDeleteNodeMutation as jest.Mock).mockReturnValue([deleteNodeMutation]);
    (useRenameNodeMutation as jest.Mock).mockReturnValue([
      renameNodeMutation,
      { isError: false },
    ]);
  });

  const renderNodeCard = async (node: NodeDto) => {
    const determineNavigationPath = (nodeId: string) =>
      nodeId === rootFolderMockData.id
        ? `/project/${projectMockData.id}/folder/${nodeId}`
        : `/project/${projectMockData.id}/file/${nodeId}`;
    const rendered = render(
      <NodeCard
        node={node}
        determineNavigationPath={determineNavigationPath}
      />,
    );
    await act(async () => {
      await Promise.resolve();
    });
    return rendered;
  };

  const openNodeMenu = (node: NodeDto) => {
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.nodeCard.menuButton.replace(
          "{nodeName}",
          node.name,
        ),
      }),
    );
  };

  it("renders folder and file content with the appropriate icon", async () => {
    const { rerender } = await renderNodeCard(rootFolderMockData);

    expect(screen.getByText(rootFolderMockData.name)).toBeInTheDocument();
    expect(screen.getByTestId("FolderIcon")).toBeInTheDocument();

    rerender(
      <NodeCard
        node={rootFileMockData}
        determineNavigationPath={(nodeId) =>
          `/project/${projectMockData.id}/file/${nodeId}`
        }
      />,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText(rootFileMockData.name)).toBeInTheDocument();
    expect(screen.queryByTestId("FolderIcon")).not.toBeInTheDocument();
  });

  it("deletes the node after confirmation from the actions menu", async () => {
    await renderNodeCard(rootFileMockData);

    openNodeMenu(rootFileMockData);
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: messages.FoldersPage.nodeCard.delete,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.nodeCard.deleteModal.deleteButton,
      }),
    );

    await waitFor(() => {
      expect(deleteNodeMutation).toHaveBeenCalledWith(rootFileMockData.id);
    });
  });

  it("renames the node", async () => {
    await renderNodeCard(rootFileMockData);

    openNodeMenu(rootFileMockData);
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: messages.FoldersPage.nodeCard.rename,
      }),
    );
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "  Renamed File  " },
    });
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    fireEvent.blur(screen.getByRole("textbox"));
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(renameNodeMutation).toHaveBeenCalledWith({
        id: rootFileMockData.id,
        name: "Renamed File",
      });
    });
  });

  it("links folder content to its route", async () => {
    await renderNodeCard(rootFolderMockData);

    expect(
      screen.getByRole("link", { name: rootFolderMockData.name }),
    ).toHaveAttribute(
      "href",
      `/project/${projectMockData.id}/folder/${rootFolderMockData.id}`,
    );
  });
});
