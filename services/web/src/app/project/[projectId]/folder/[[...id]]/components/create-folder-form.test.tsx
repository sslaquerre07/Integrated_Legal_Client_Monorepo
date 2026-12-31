import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useCreateFolderMutation } from "$src/store/nodesApi/nodesApiSlice";
import { CreateFolderForm, useCreateFolderForm } from "./create-folder-form";
import { renderFormDialog } from "$src/test/utils/render-form-dialog";
import { projectMockData } from "$src/test/fixtures/project-test-data";
import { messages } from "$src/i18n/messages";
import { mockUseParams } from "$src/test/mocks/next-navigation";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useCreateFolderMutation: jest.fn(),
}));

const mockUseCreateFolderMutation = useCreateFolderMutation as jest.Mock;

function renderForm(folderId: string | null = null) {
  mockUseParams.mockReturnValue({
    projectId: projectMockData.id,
    ...(folderId ? { id: [folderId] } : {}),
  });
  return renderFormDialog({
    useForm: useCreateFolderForm,
    title: messages.FoldersPage.createFolderModal.title,
    renderForm: (props) => <CreateFolderForm {...props} />,
  });
}

describe("CreateFolderForm", () => {
  const createFolder = jest.fn();

  beforeEach(() => {
    createFolder.mockResolvedValue({ data: { id: "new-folder-id" } });
    mockUseCreateFolderMutation.mockReturnValue([
      createFolder,
      { isError: false },
    ]);
  });

  it("only creates a folder when the name has text", async () => {
    renderForm();

    const input = screen.getByRole("textbox");
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    for (const invalidName of ["", "   "]) {
      fireEvent.change(input, { target: { value: invalidName } });
      fireEvent.blur(input);
      await waitFor(() => {
        expect(
          screen.getByText(
            messages.FoldersPage.createFolderModal.form.nameValidationError,
          ),
        ).toBeInTheDocument();
      });
      expect(submitButton).toBeDisabled();
    }

    fireEvent.change(input, { target: { value: "Real Folder" } });
    fireEvent.blur(input);
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createFolder).toHaveBeenCalledWith({
        projectId: projectMockData.id,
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
    fireEvent.blur(input);
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createFolder).toHaveBeenCalledWith({
        projectId: projectMockData.id,
        name: "New Folder",
        parentId: "current-folder-id",
      });
    });
  });

  it("creates a folder without a parent id in the root folder", async () => {
    renderForm();
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Root Folder" } });
    fireEvent.blur(input);
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createFolder).toHaveBeenCalledWith({
        projectId: projectMockData.id,
        name: "Root Folder",
        parentId: undefined,
      });
    });
  });
});
