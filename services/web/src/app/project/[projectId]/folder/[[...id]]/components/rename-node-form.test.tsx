import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useRenameNodeMutation } from "$src/store/nodesApi/nodesApiSlice";
import RenameNodeForm, { useRenameNodeForm } from "./rename-node-form";
import { renderFormDialog } from "$src/test/utils/render-form-dialog";
import { rootFileMockData } from "$src/test/fixtures/node-test-data";
import { messages } from "$src/i18n/messages";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useRenameNodeMutation: jest.fn(),
}));

const mockUseRenameNodeMutation = useRenameNodeMutation as jest.Mock;

function renderForm() {
  return renderFormDialog({
    useForm: () => useRenameNodeForm("Original Name"),
    title: messages.FoldersPage.renameNodeModal.title.replace(
      "{nodeName}",
      "Original Name",
    ),
    renderForm: (props) => (
      <RenameNodeForm nodeId={rootFileMockData.id} {...props} />
    ),
  });
}

describe("RenameNodeForm", () => {
  const renameNode = jest.fn();

  beforeEach(() => {
    renameNode.mockResolvedValue({ data: { id: rootFileMockData.id } });
    mockUseRenameNodeMutation.mockReturnValue([
      renameNode,
      { isError: false },
    ]);
  });

  it("does not rename the node when the new name is empty or whitespace", async () => {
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
            messages.FoldersPage.renameNodeModal.form.nameValidationError,
          ),
        ).toBeInTheDocument();
      });
      expect(submitButton).toBeDisabled();
    }
    expect(renameNode).not.toHaveBeenCalled();
  });

  it("trims the new name and sends the node id", async () => {
    renderForm();
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "  Renamed Node  " } });
    fireEvent.blur(input);
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(renameNode).toHaveBeenCalledWith({
        id: rootFileMockData.id,
        name: "Renamed Node",
      });
    });
  });
});
