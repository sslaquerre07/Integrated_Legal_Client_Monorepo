import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRenameNodeMutation } from "$src/store/nodesApi/nodesApiSlice";
import RenameNodeForm, { useRenameNodeForm } from "./rename-node-form";
import { messages } from "$src/i18n/messages";
import WrappedDialog from "$src/app/components/wrapped-dialog";

jest.mock("$src/store/nodesApi/nodesApiSlice", () => ({
  useRenameNodeMutation: jest.fn(),
}));

const mockUseRenameNodeMutation = useRenameNodeMutation as jest.Mock;

function RenameNodeFormHarness() {
  const { form, formId } = useRenameNodeForm("Original Name");

  return (
    <WrappedDialog
      open
      onClose={() => {}}
      title={messages.FoldersPage.renameNodeModal.title.replace(
        "{nodeName}",
        "Original Name",
      )}
      content={
        <RenameNodeForm
          nodeId="node-id"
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

describe("RenameNodeForm", () => {
  const renameNode = jest.fn();

  beforeEach(() => {
    renameNode.mockReset().mockResolvedValue({ data: { id: "node-id" } });
    mockUseRenameNodeMutation.mockReturnValue([
      renameNode,
      { isError: false },
    ]);
  });

  it("does not rename the node when the new name is whitespace", async () => {
    render(<RenameNodeFormHarness />);
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.blur(input);
    await waitFor(() => {
      expect(
        screen.getByText(
          messages.FoldersPage.renameNodeModal.form.nameValidationError,
        ),
      ).toBeInTheDocument();
    });
    expect(renameNode).not.toHaveBeenCalled();
  });

  it("trims the new name and sends the node id", async () => {
    render(<RenameNodeFormHarness />);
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
        id: "node-id",
        name: "Renamed Node",
      });
    });
  });
});
