import { act, screen } from "@testing-library/react";
import { makeStore } from "$src/store/store";
import { NodeDto } from "@repo/types";
import {
  rootFileMockData,
  rootFolderMockData,
  folderStructureMockData,
} from "$src/test/fixtures/node-test-data";
import { projectMockData } from "$src/test/fixtures/project-test-data";
import { mockUseParams } from "$src/test/mocks/next-navigation";
import NodeSection from "./node-section";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";
import { nodesApiSlice } from "$src/store/nodesApi/nodesApiSlice";
import { folderStructureArgs } from "$src/store/nodesApi/utils";

jest.mock(
  "./node-card",
  () =>
    function NodeCardMock({ node }: { node: NodeDto }) {
      return <div data-testid="node-card">{node.name}</div>;
    },
);

async function renderSection(
  nodes: NodeDto[] = [],
  isFolderNodeSection = false,
  folderId: string | null = null,
) {
  const store = makeStore();
  await store.dispatch(
    nodesApiSlice.util.upsertQueryData(
      "getFolderStructure",
      folderStructureArgs(projectMockData.id, folderId),
      folderStructureMockData,
    ),
  );
  const rendered = renderWithProviders(
    <NodeSection isFolderNodeSection={isFolderNodeSection} nodes={nodes} />,
    { store },
  );
  await act(async () => {
    await Promise.resolve();
  });
  return rendered;
}

describe("NodeSection", () => {
  it("renders the correct number of child node cards in each section", async () => {
    mockUseParams.mockReturnValue({ projectId: projectMockData.id });

    const { rerender } = await renderSection(
      [rootFolderMockData, rootFileMockData],
      true,
    );

    expect(screen.getAllByTestId("node-card")).toHaveLength(2);
    rerender(<NodeSection nodes={[rootFileMockData]} />);
    expect(screen.getAllByTestId("node-card")).toHaveLength(1);
  });

  it("shows the home breadcrumb and dashboard link", async () => {
    mockUseParams.mockReturnValue({
      projectId: projectMockData.id,
      id: [rootFolderMockData.id],
    });

    await renderSection([], true, rootFolderMockData.id);
    expect(
      screen.getByText(messages.FoldersPage.breadcrumbs.home),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: messages.FoldersPage.backToDashboardButtonContent,
      }),
    ).toHaveAttribute("href", "/project");
  });

  it("shows create containers at the start of each section", async () => {
    mockUseParams.mockReturnValue({ projectId: "project-1" });

    const { rerender } = await renderSection([], true);

    expect(
      screen.getByText(messages.FoldersPage.createFolderModal.title),
    ).toBeInTheDocument();

    rerender(<NodeSection nodes={[]} />);

    expect(
      screen.getByText(messages.FoldersPage.createFileModal.title),
    ).toBeInTheDocument();
  });

  it("shows manage permissions on the project-specific folder page", async () => {
    mockUseParams.mockReturnValue({ projectId: "project-1" });

    await renderSection([], true);

    expect(
      screen.getByRole("button", {
        name: messages.DashboardPage.managePermissionsButton.content,
      }),
    ).toBeInTheDocument();
  });
});
