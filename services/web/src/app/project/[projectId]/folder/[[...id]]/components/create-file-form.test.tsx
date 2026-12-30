import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useCreateFileMutation } from "$src/store/nodesApi/nodesApiSlice";
import CreateFileForm, { useCreateFileForm } from "./create-file-form";
import { renderFormDialog } from "$src/test/utils/render-form-dialog";
import { projectMockData } from "$src/test/fixtures/project-test-data";
import { messages } from "$src/i18n/messages";
import { mockUseParams } from "$src/test/mocks/next-navigation";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useCreateFileMutation: jest.fn(),
}));

const mockUseCreateFileMutation = useCreateFileMutation as jest.Mock;

function renderForm(folderId: string | null = null) {
  mockUseParams.mockReturnValue({
    projectId: projectMockData.id,
    ...(folderId ? { id: [folderId] } : {}),
  });
  return renderFormDialog({
    useForm: useCreateFileForm,
    title: messages.FoldersPage.createFileModal.title,
    renderForm: (props) => <CreateFileForm {...props} />,
  });
}

describe("CreateFileForm", () => {
  const createFile = jest.fn();

  beforeEach(() => {
    createFile.mockResolvedValue({ data: undefined });
    mockUseCreateFileMutation.mockReturnValue([
      createFile,
      { isError: false, error: undefined },
    ]);
  });

  it("uploads more than one file to the correct folder", async () => {
    renderForm("current-folder-id");
    const files = [
      new File(["contract"], "contract.pdf", { type: "application/pdf" }),
      new File(["evidence"], "evidence.txt", { type: "text/plain" }),
    ];

    fireEvent.change(
      screen.getByLabelText(
        messages.FoldersPage.createFileModal.form.inputLabel,
      ),
      { target: { files } },
    );
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createFile).toHaveBeenCalledTimes(2);
    });
    expect(createFile).toHaveBeenNthCalledWith(1, {
      projectId: projectMockData.id,
      parentId: "current-folder-id",
      file: files[0],
    });
    expect(createFile).toHaveBeenNthCalledWith(2, {
      projectId: projectMockData.id,
      parentId: "current-folder-id",
      file: files[1],
    });
  });

  it("omits parentId when there is no current folder", async () => {
    renderForm();
    const files = [new File(["a"], "a.txt", { type: "text/plain" })];

    fireEvent.change(
      screen.getByLabelText(
        messages.FoldersPage.createFileModal.form.inputLabel,
      ),
      { target: { files } },
    );
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(createFile).toHaveBeenCalledWith({
        projectId: projectMockData.id,
        parentId: undefined,
        file: files[0],
      });
    });
  });
});
