import { act, screen } from "@testing-library/react";
import { FolderStructureDto, NodeDto } from "@repo/types";
import FileUploadPage from "./page";
import {
  nodesApiSlice,
  useGetFolderStructureQuery,
} from "$src/store/nodesApi/nodesApiSlice";
import { makeStore } from "$src/store/store";
import { renderWithProviders } from "$src/test/utils/render";
import { folderStructureArgs } from "$src/store/nodesApi/utils";
import { mockUseParams } from "$src/test/mocks/next-navigation";
import {
  emptyFolderStructure,
  folderStructureMockData,
  rootFileMockData,
  rootFolderMockData,
} from "$src/test/fixtures/node-test-data";
import { messages } from "$src/i18n/messages";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  ...jest.requireActual("$src/store/nodesApi/nodesApiSlice"),
  useGetFolderStructureQuery: jest.fn(),
}));

jest.mock(
  "./components/node-section",
  () =>
    function NodeSectionMock({
      isFolderNodeSection = false,
      nodes,
    }: {
      isFolderNodeSection?: boolean;
      nodes: NodeDto[];
    }) {
      return (
        <section
          data-testid={isFolderNodeSection ? "folder-section" : "file-section"}
        >
          <h2>{isFolderNodeSection ? "Folders" : "Files"}</h2>
          {nodes.map((node) => (
            <span key={node.id}>{node.name}</span>
          ))}
        </section>
      );
    },
);

jest.mock(
  "$src/app/components/horizontal-divider",
  () =>
    function HorizontalDividerMock() {
      return <hr data-testid="section-divider" />;
    },
);

const mockUseGetFolderStructureQuery = useGetFolderStructureQuery as jest.Mock;

async function renderPage({
  folderId = null,
  structure = emptyFolderStructure,
}: { folderId?: string | null; structure?: FolderStructureDto } = {}) {
  const store = makeStore();
  await store.dispatch(
    nodesApiSlice.util.upsertQueryData(
      "getFolderStructure",
      folderStructureArgs("project-1", folderId),
      structure,
    ),
  );
  const params = folderId ? { id: [folderId] } : {};
  mockUseParams.mockReturnValue({
    projectId: "project-1",
    ...(folderId ? { id: [folderId] } : {}),
  });
  await act(async () => {
    renderWithProviders(<FileUploadPage params={Promise.resolve(params)} />, {
      store,
    });
  });
}

describe("FileUploadPage", () => {
  beforeEach(() => {
    mockUseGetFolderStructureQuery.mockReturnValue({ isLoading: false });
  });

  it("shows a loading state while the folder structure is loading", async () => {
    mockUseGetFolderStructureQuery.mockReturnValue({ isLoading: true });

    await renderPage();

    expect(
      screen.getByText(messages.FileUpload.loadingStatus),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("folder-section")).not.toBeInTheDocument();
    expect(screen.queryByTestId("file-section")).not.toBeInTheDocument();
  });

  it("shows an error state when the folder structure fails to load", async () => {
    const errorFixture = {
      status: "bad",
      error: "demo error",
    };
    mockUseGetFolderStructureQuery.mockReturnValue({
      isLoading: false,
      isError: true,
      error: errorFixture,
    });

    await expect(renderPage()).rejects.toEqual(errorFixture);
  });

  it("renders folders and files in separate sections", async () => {
    await renderPage({ structure: folderStructureMockData });

    expect(screen.getByTestId("folder-section")).toHaveTextContent(
      rootFolderMockData.name,
    );
    expect(screen.getByTestId("folder-section")).not.toHaveTextContent(
      rootFileMockData.name,
    );
    expect(screen.getByTestId("file-section")).toHaveTextContent(
      rootFileMockData.name,
    );
    expect(screen.getByTestId("file-section")).not.toHaveTextContent(
      rootFolderMockData.name,
    );
    expect(screen.getByTestId("section-divider")).toBeInTheDocument();
  });
});
