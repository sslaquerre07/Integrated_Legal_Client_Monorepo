import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useCreateFileMutation } from "$src/store/nodesApi/nodesApiSlice";
import CreateFileForm, { useCreateFileForm } from "./create-file-form";
import { makeStore } from "$src/store/store";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";
import { mockUseParams } from "$src/test/mocks/next-navigation";
import WrappedDialog from "$src/app/components/wrapped-dialog";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useCreateFileMutation: jest.fn(),
}));

const mockUseCreateFileMutation = useCreateFileMutation as jest.Mock;

function CreateFileFormHarness() {
  const { form, formId } = useCreateFileForm();

  return (
    <WrappedDialog
      open
      onClose={() => {}}
      title={messages.FoldersPage.createFileModal.title}
      content={
        <CreateFileForm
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
  return renderWithProviders(<CreateFileFormHarness />, { store });
}

describe("CreateFileForm", () => {
  const createFile = jest.fn();

  beforeEach(() => {
    createFile.mockReset().mockResolvedValue({ data: undefined });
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
      expect(createFile).toHaveBeenNthCalledWith(1, {
        projectId: "project-1",
        parentId: "current-folder-id",
        file: files[0],
      });
      expect(createFile).toHaveBeenNthCalledWith(2, {
        projectId: "project-1",
        parentId: "current-folder-id",
        file: files[1],
      });
      expect(createFile).toHaveBeenCalledTimes(2);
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
        projectId: "project-1",
        parentId: undefined,
        file: files[0],
      });
    });
  });
});
