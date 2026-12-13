import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useCreateFolderMutation } from "$src/store/nodesApi/nodesApiSlice";
import CreateFolderForm from "./create-folder-form";
import { makeStore } from "$src/store/store";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";
import { mockUseParams } from "$src/test/mocks/next-navigation";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useCreateFolderMutation: jest.fn(),
}));

const mockUseCreateFolderMutation = useCreateFolderMutation as jest.Mock;

function renderForm(folderId: string | null = null) {
  mockUseParams.mockReturnValue(folderId ? { id: [folderId] } : {});
  const store = makeStore();
  return renderWithProviders(<CreateFolderForm />, { store });
}

describe("CreateFolderForm", () => {
  const createFolder = jest.fn();

  beforeEach(() => {
    createFolder.mockResolvedValue({ data: { id: "new-folder-id" } });
    mockUseCreateFolderMutation.mockReturnValue([createFolder]);
  });

  it("only creates a folder when the name has text", async () => {
    renderForm();

    for (const name of ["", "   ", "Real Folder"]) {
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: name },
      });
      fireEvent.click(
        screen.getByRole("button", {
          name: messages.FoldersPage.createFolderModal.form.submitButtonContent,
        }),
      );
    }

    await waitFor(() => {
      expect(createFolder).toHaveBeenCalledWith({
        name: "Real Folder",
        parentId: undefined,
      });
    });
    expect(createFolder).toHaveBeenCalledTimes(1);
  });

  it("creates a folder in the current folder", async () => {
    renderForm("current-folder-id");
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "  New Folder  " } });
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.createFolderModal.form.submitButtonContent,
      }),
    );

    await waitFor(() => {
      expect(createFolder).toHaveBeenCalledWith({
        name: "New Folder",
        parentId: "current-folder-id",
      });
      expect(input).toHaveValue("");
    });
  });

  it("creates a folder without a parent id in the root folder", async () => {
    renderForm();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Root Folder" },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.createFolderModal.form.submitButtonContent,
      }),
    );

    await waitFor(() => {
      expect(createFolder).toHaveBeenCalledWith({
        name: "Root Folder",
        parentId: undefined,
      });
    });
  });
});
