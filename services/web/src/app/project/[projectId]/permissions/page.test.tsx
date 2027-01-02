import { screen } from "@testing-library/react";
import { renderWithProviders } from "$src/test/utils/render";
import { mockUseParams } from "$src/test/mocks/next-navigation";
import { messages } from "$src/i18n/messages";
import ProjectPermissionsPage from "./page";

jest.mock("$src/store/projectPermissionsApi/projectPermissionsApiSlice", () => ({
  useGetProjectPermissionsQuery: jest.fn(),
}));

jest.mock("./components/add-user-dialog", () => ({
  __esModule: true,
  default: () => <button type="button">Add User</button>,
}));

jest.mock("./components/revoke-user-dialog", () => ({
  __esModule: true,
  default: ({ email }: { email: string }) => (
    <button type="button">Revoke {email}</button>
  ),
}));

const {
  useGetProjectPermissionsQuery,
} = jest.requireMock(
  "$src/store/projectPermissionsApi/projectPermissionsApiSlice",
) as {
  useGetProjectPermissionsQuery: jest.Mock;
};

describe("ProjectPermissionsPage", () => {
  beforeEach(() => {
    mockUseParams.mockReturnValue({ projectId: "project-1" });
  });

  it("shows a loading indicator while permissions load", () => {
    useGetProjectPermissionsQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });

    renderWithProviders(<ProjectPermissionsPage />);

    expect(
      screen.getByLabelText(messages.FoldersPage.permissions.loading),
    ).toBeInTheDocument();
  });

  it("renders permitted users and the add-user control", () => {
    useGetProjectPermissionsQuery.mockReturnValue({
      data: [
        { id: "user-1", email: "one@example.com" },
        { id: "user-2", email: "two@example.com" },
      ],
      isLoading: false,
      isError: false,
    });

    renderWithProviders(<ProjectPermissionsPage />);

    expect(
      screen.getByText(messages.FoldersPage.permissions.authenticatedUsers),
    ).toBeInTheDocument();
    expect(screen.getByText("one@example.com")).toBeInTheDocument();
    expect(screen.getByText("two@example.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add User" })).toBeInTheDocument();
  });
});
