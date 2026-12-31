import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { messages } from "$src/i18n/messages";
import AddUserDialog from "./add-user-dialog";

const mockGrantPermission = jest.fn();

jest.mock("$src/store/usersApi/usersApiSlice", () => ({
  useSearchUsersQuery: jest.fn(),
}));

jest.mock(
  "$src/store/projectPermissionsApi/projectPermissionsApiSlice",
  () => ({
    useGrantProjectPermissionMutation: () => [
      mockGrantPermission,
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

const { useSearchUsersQuery } = jest.requireMock(
  "$src/store/usersApi/usersApiSlice",
) as {
  useSearchUsersQuery: jest.Mock;
};

describe("AddUserDialog", () => {
  beforeEach(() => {
    mockGrantPermission.mockReset();
    mockNotify.error.mockReset();
    mockNotify.success.mockReset();
    mockGrantPermission.mockReturnValue({
      unwrap: () => Promise.resolve(),
    });
  });

  it("selects search results and grants permission for selected users", async () => {
    useSearchUsersQuery.mockReturnValue({
      data: [
        { id: "user-1", email: "new@example.com" },
      ],
      isFetching: false,
    });

    renderWithProviders(
      <AddUserDialog
        projectId="project-1"
        existingUsers={[]}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.permissions.addUser,
      }),
    );
    fireEvent.change(
      screen.getByLabelText(messages.FoldersPage.permissions.searchByEmail),
      { target: { value: "new" } },
    );
    fireEvent.click(screen.getByText("new@example.com"));

    const addButton = screen.getByRole("button", {
      name: messages.FoldersPage.permissions.add,
    });
    expect(addButton).toBeEnabled();
    fireEvent.click(addButton);

    await waitFor(() =>
      expect(mockGrantPermission).toHaveBeenCalledWith({
        projectId: "project-1",
        userId: "user-1",
      }),
    );
  });

  it("reports partial failures and retains users that failed", async () => {
    useSearchUsersQuery.mockReturnValue({
      data: [
        { id: "user-1", email: "one@example.com" },
        { id: "user-2", email: "two@example.com" },
      ],
      isFetching: false,
    });
    mockGrantPermission.mockImplementation(({ userId }) => ({
      unwrap: () =>
        userId === "user-1"
          ? Promise.resolve()
          : Promise.reject(new Error("failed")),
    }));

    renderWithProviders(
      <AddUserDialog
        projectId="project-1"
        existingUsers={[]}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.permissions.addUser,
      }),
    );
    fireEvent.change(
      screen.getByLabelText(messages.FoldersPage.permissions.searchByEmail),
      { target: { value: "example" } },
    );
    fireEvent.click(screen.getByText("one@example.com"));
    fireEvent.click(screen.getByText("two@example.com"));
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.permissions.add,
      }),
    );

    await waitFor(() =>
      expect(mockNotify.error).toHaveBeenCalledWith(
        messages.FoldersPage.permissions.addNotification.partial
          .replace("{successCount}", "1")
          .replace("{totalCount}", "2"),
      ),
    );
    expect(screen.getAllByText("two@example.com")).not.toHaveLength(0);
  });

  it("disables existing users in search results", () => {
    useSearchUsersQuery.mockReturnValue({
      data: [
        { id: "user-1", email: "existing@example.com" },
      ],
      isFetching: false,
    });

    renderWithProviders(
      <AddUserDialog
        projectId="project-1"
        existingUsers={[{ id: "user-1", email: "existing@example.com" }]}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: messages.FoldersPage.permissions.addUser,
      }),
    );
    fireEvent.change(
      screen.getByLabelText(messages.FoldersPage.permissions.searchByEmail),
      { target: { value: "existing" } },
    );

    expect(
      screen.getByRole("button", { name: /existing@example\.com/ }),
    ).toHaveAttribute("aria-disabled", "true");
  });
});
