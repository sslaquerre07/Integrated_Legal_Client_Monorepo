import { fireEvent, screen } from "@testing-library/react";
import { makeStore } from "$src/store/store";
import { NodeDto } from "@repo/types";
import {
  rootFileMockData,
  rootFolderMockData,
  folderStructureMockData,
} from "$src/test/fixtures/node-test-data";
import {
  mockRouter,
  mockUseParams,
} from "$src/test/mocks/next-navigation";
import NodeSection from "./node-section";
import { Typography } from "@mui/material";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";
import { nodesApiSlice } from "$src/store/nodesApi/nodesApiSlice";
import { folderStructureArgs } from "$src/utils/node-helper";

jest.mock(
  "$src/app/file-upload/components/node-card",
  () =>
    function NodeCardMock({ node }: { node: NodeDto }) {
      return <Typography data-testid="node-card">{node.name}</Typography>;
    },
);

jest.mock(
  "$src/app/file-upload/components/create-folder-form",
  () =>
    function CreateFolderFormMock() {
      return <button type="button">Create Folder</button>;
    },
);

jest.mock(
  "$src/app/file-upload/components/create-file-form",
  () =>
    function CreateFileFormMock() {
      return <button type="button">Create File</button>;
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
      folderStructureArgs(folderId),
      folderStructureMockData,
    ),
  );
  return renderWithProviders(
    <NodeSection isFolderNodeSection={isFolderNodeSection} nodes={nodes} />,
    { store },
  );
}

describe("NodeSection", () => {
  it("renders the correct number of child node cards in each section", async () => {
    mockUseParams.mockReturnValue({});

    const { rerender } = await renderSection(
      [rootFolderMockData, rootFileMockData],
      true,
    );

    expect(screen.getAllByTestId("node-card")).toHaveLength(2);

    rerender(<NodeSection nodes={[rootFileMockData]} />);

    expect(screen.getAllByTestId("node-card")).toHaveLength(1);
  });

  it("shows the home breadcrumb and navigates back when the back button is pressed", async () => {
    mockUseParams.mockReturnValue({
      id: [rootFolderMockData.id],
    });

    await renderSection([], true, rootFolderMockData.id);
    const backButtonLabel = messages.Components.backButton;

    expect(
      screen.getByText(messages.FileUpload.breadcrumbs.home),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: backButtonLabel }));

    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });
});
