import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginPage from "./page";
import {
  useLoginMutation,
  useRegisterMutation,
} from "$src/store/authApi/authApiSlice";
import { messages } from "$src/i18n/messages";
import { mockRouter } from "$src/test/mocks/next-navigation";

jest.mock("$src/store/authApi/authApiSlice", () => ({
  useLoginMutation: jest.fn(),
  useRegisterMutation: jest.fn(),
}));

const mockUseLoginMutation = useLoginMutation as jest.Mock;
const mockUseRegisterMutation = useRegisterMutation as jest.Mock;
const mockLogin = jest.fn();
const mockRegister = jest.fn();

function renderPage() {
  return render(<LoginPage />);
}

describe("LoginPage", () => {
  beforeEach(() => {
    mockLogin.mockReset();
    mockRegister.mockReset();
    mockLogin.mockReturnValue({
      unwrap: jest.fn().mockResolvedValue({}),
    });
    mockRegister.mockReturnValue({
      unwrap: jest.fn().mockResolvedValue({}),
    });
    mockUseLoginMutation.mockReturnValue([mockLogin, { isLoading: false }]);
    mockUseRegisterMutation.mockReturnValue([
      mockRegister,
      { isLoading: false },
    ]);
  });

  it("renders the login fields and default actions", () => {
    renderPage();

    expect(
      screen.getByRole("img", { name: messages.LoginPage.logoAlt }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(messages.LoginPage.email.label)).toHaveAttribute(
      "type",
      "email",
    );
    expect(
      screen.getByLabelText(messages.LoginPage.password.label),
    ).toHaveAttribute("type", "password");
    expect(
      screen.getByRole("button", { name: messages.LoginPage.actions.logIn }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(messages.LoginPage.accountPrompt.newAccount),
    ).toBeInTheDocument();
  });

  it("submits login credentials and redirects to projects", async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(messages.LoginPage.email.label), {
      target: { value: "person@example.com" },
    });
    fireEvent.change(screen.getByLabelText(messages.LoginPage.password.label), {
      target: { value: "secret123" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: messages.LoginPage.actions.logIn }),
    );

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "person@example.com",
        password: "secret123",
      });
      expect(mockRouter.replace).toHaveBeenCalledWith("/project");
    });
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("registers credentials after switching to sign-up mode", async () => {
    renderPage();
    fireEvent.click(
      screen.getByRole("button", { name: messages.LoginPage.actions.signUp }),
    );
    fireEvent.change(screen.getByLabelText(messages.LoginPage.email.label), {
      target: { value: "new@example.com" },
    });
    fireEvent.change(screen.getByLabelText(messages.LoginPage.password.label), {
      target: { value: "newsecret" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: messages.LoginPage.actions.signUp }),
    );

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        email: "new@example.com",
        password: "newsecret",
      });
      expect(mockRouter.replace).toHaveBeenCalledWith("/verify-email");
    });
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("shows a localized error when login fails", async () => {
    mockLogin.mockReturnValue({
      unwrap: jest.fn().mockRejectedValue(new Error("unauthorized")),
    });
    renderPage();
    fireEvent.change(screen.getByLabelText(messages.LoginPage.email.label), {
      target: { value: "person@example.com" },
    });
    fireEvent.change(screen.getByLabelText(messages.LoginPage.password.label), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: messages.LoginPage.actions.logIn }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      messages.LoginPage.errors.logIn,
    );
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it("redirects inactive users to email verification after login", async () => {
    mockLogin.mockReturnValue({
      unwrap: jest.fn().mockRejectedValue({ status: 403 }),
    });
    renderPage();
    fireEvent.change(screen.getByLabelText(messages.LoginPage.email.label), {
      target: { value: "inactive@example.com" },
    });
    fireEvent.change(screen.getByLabelText(messages.LoginPage.password.label), {
      target: { value: "password" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: messages.LoginPage.actions.logIn }),
    );

    await waitFor(() => {
      expect(mockRouter.replace).toHaveBeenCalledWith("/verify-email");
    });
  });
});
