import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useCreateFolderMutation } from "$src/store/nodesApi/nodesApiSlice";
import { CreateFolderForm, useCreateFolderForm } from "./create-folder-form";
import { makeStore } from "$src/store/store";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";
import { mockUseParams } from "$src/test/mocks/next-navigation";
import WrappedDialog from "$src/app/components/wrapped-dialog";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useCreateFolderMutation: jest.fn(),
}));

const mockUseCreateFolderMutation = useCreateFolderMutation as jest.Mock;

function CreateFolderFormHarness() {
  const { form, formId } = useCreateFolderForm();

  return (
    <WrappedDialog
      open
      onClose={() => {}}
      title={messages.FoldersPage.createFolderModal.title}
      content={
        <CreateFolderForm
          form={form}
          formId={formId}
          onDone={() => {}}
        />
      }
      formControl={form.control}
      formId={formId}
    />
  );
}

function renderForm(folderId: string | null = null) {
  mockUseParams.mockReturnValue({
    projectId: "project-1",
    ...(folderId ? { id: [folderId] } : {}),
  });
  const store = makeStore();
  return renderWithProviders(<CreateFolderFormHarness />, { store });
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
    for (const name of ["", "   ", "Real Folder"]) {
      fireEvent.change(input, { target: { value: name } });
      fireEvent.blur(input);

      if (name.trim()) {
        await waitFor(() => expect(submitButton).toBeEnabled());
        fireEvent.click(submitButton);
      } else {
        await waitFor(() => {
          expect(
            screen.getByText(
              messages.FoldersPage.createFolderModal.form
                .nameValidationError,
            ),
          ).toBeInTheDocument();
        });
        expect(submitButton).toBeDisabled();
      }
    }

    await waitFor(() => {
      expect(createFolder).toHaveBeenCalledWith({
        projectId: "project-1",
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
        projectId: "project-1",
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
        projectId: "project-1",
        name: "Root Folder",
        parentId: undefined,
      });
    });
  });
});
