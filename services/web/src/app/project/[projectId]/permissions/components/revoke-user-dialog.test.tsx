import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";
import RevokeUserDialog from "./revoke-user-dialog";

const mockRevokePermission = jest.fn();

jest.mock(
  "$src/store/projectPermissionsApi/projectPermissionsApiSlice",
  () => ({
    useRevokeProjectPermissionMutation: () => [
      mockRevokePermission,
      { isLoading: false },
    ],
  }),
);

jest.mock("$src/utils/notify", () => ({
  notify: {
    error: jest.fn(),
    success: jest.fn(),
  },
}));

const { notify: mockNotify } = jest.requireMock("$src/utils/notify") as {
  notify: { error: jest.Mock; success: jest.Mock };
};

describe("RevokeUserDialog", () => {
  beforeEach(() => {
    mockRevokePermission.mockReset();
    mockNotify.error.mockReset();
    mockNotify.success.mockReset();
    mockRevokePermission.mockReturnValue({
      unwrap: () => Promise.resolve(),
    });
  });

  it("opens confirmation and revokes when confirmed", async () => {
    renderWithProviders(
      <RevokeUserDialog
        projectId="project-1"
        userId="user-1"
        email="one@example.com"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: `${messages.FoldersPage.permissions.revoke}: one@example.com`,
      }),
    );
    expect(
      screen.getByText(messages.FoldersPage.permissions.confirmRevokeTitle),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.permissions.confirmRevoke,
      }),
    );

    await waitFor(() =>
      expect(mockRevokePermission).toHaveBeenCalledWith({
        projectId: "project-1",
        userId: "user-1",
      }),
    );
  });

  it("shows an error notification when revoke fails", async () => {
    mockRevokePermission.mockReturnValue({
      unwrap: () => Promise.reject(new Error("failed")),
    });

    renderWithProviders(
      <RevokeUserDialog
        projectId="project-1"
        userId="user-1"
        email="one@example.com"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: `${messages.FoldersPage.permissions.revoke}: one@example.com`,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.permissions.confirmRevoke,
      }),
    );

    await waitFor(() =>
      expect(mockNotify.error).toHaveBeenCalledWith(
        messages.FoldersPage.permissions.revokeNotification.error,
      ),
    );
  });

  it("closes confirmation without revoking when canceled", () => {
    renderWithProviders(
      <RevokeUserDialog
        projectId="project-1"
        userId="user-1"
        email="one@example.com"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: `${messages.FoldersPage.permissions.revoke}: one@example.com`,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.permissions.cancel,
      }),
    );

    expect(mockRevokePermission).not.toHaveBeenCalled();
  });
});
