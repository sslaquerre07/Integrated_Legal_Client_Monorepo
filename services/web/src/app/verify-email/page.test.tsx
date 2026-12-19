import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import VerifyEmailPage from "./page";
import {
  useResendVerificationEmailMutation,
  useVerifyEmailMutation,
} from "$src/store/authApi/authApiSlice";
import { messages } from "$src/i18n/messages";
import { mockRouter, mockUseSearchParams } from "$src/test/mocks/next-navigation";

jest.mock("$src/store/authApi/authApiSlice", () => ({
  useVerifyEmailMutation: jest.fn(),
  useResendVerificationEmailMutation: jest.fn(),
}));

const mockUseVerifyEmailMutation = useVerifyEmailMutation as jest.Mock;
const mockUseResendVerificationEmailMutation =
  useResendVerificationEmailMutation as jest.Mock;
const mockVerifyEmail = jest.fn();
const mockResendVerificationEmail = jest.fn();

function setSearchParams(params: string) {
  mockUseSearchParams.mockReturnValue(new URLSearchParams(params));
}

describe("VerifyEmailPage", () => {
  beforeEach(() => {
    mockVerifyEmail.mockReset();
    mockResendVerificationEmail.mockReset();
    mockVerifyEmail.mockReturnValue({
      unwrap: jest.fn().mockResolvedValue({}),
    });
    mockResendVerificationEmail.mockReturnValue({
      unwrap: jest.fn().mockResolvedValue({}),
    });
    mockUseVerifyEmailMutation.mockReturnValue([
      mockVerifyEmail,
      { isLoading: false, isError: false, isSuccess: false },
    ]);
    mockUseResendVerificationEmailMutation.mockReturnValue([
      mockResendVerificationEmail,
      { isLoading: false, isError: false, isSuccess: false },
    ]);
  });

  it("shows instructions when no token is provided", () => {
    setSearchParams("");

    render(<VerifyEmailPage />);

    expect(
      screen.getByRole("heading", {
        name: messages.VerifyEmailPage.waiting.title,
      }),
    ).toBeInTheDocument();
  });

  it("shows the verify button when a token is provided", () => {
    setSearchParams("token=test-token");

    render(<VerifyEmailPage />);

    expect(
      screen.getByRole("button", {
        name: messages.VerifyEmailPage.verification.button,
      }),
    ).toBeInTheDocument();
  });

  it("verifies the provided token and routes to projects on success", async () => {
    setSearchParams("token=test-token");

    render(<VerifyEmailPage />);
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.VerifyEmailPage.verification.button,
      }),
    );

    await waitFor(() => {
      expect(mockVerifyEmail).toHaveBeenCalledWith({ token: "test-token" });
      expect(mockRouter.replace).toHaveBeenCalledWith("/project");
    });
  });

  it("shows resend controls after verification fails", () => {
    setSearchParams("token=expired-token");
    mockUseVerifyEmailMutation.mockReturnValue([
      mockVerifyEmail,
      { isLoading: false, isError: true, isSuccess: false },
    ]);

    render(<VerifyEmailPage />);

    expect(
      screen.getByRole("heading", {
        name: messages.VerifyEmailPage.error.title,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: messages.VerifyEmailPage.error.resendButton,
      }),
    ).toBeInTheDocument();
  });

  it("requests another verification email from the failure state", async () => {
    setSearchParams("token=expired-token");
    mockUseVerifyEmailMutation.mockReturnValue([
      mockVerifyEmail,
      { isLoading: false, isError: true, isSuccess: false },
    ]);

    render(<VerifyEmailPage />);
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.VerifyEmailPage.error.resendButton,
      }),
    );

    await waitFor(() => {
      expect(mockResendVerificationEmail).toHaveBeenCalledWith();
    });
  });
});
