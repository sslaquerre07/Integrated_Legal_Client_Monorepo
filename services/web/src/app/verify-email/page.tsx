"use client";

import { Suspense } from "react";
import type { ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import {
  useResendVerificationEmailMutation,
  useVerifyEmailMutation,
} from "$src/store/authApi/authApiSlice";
import { messages } from "$src/i18n/messages";

const pageLayoutSx = {
  display: "flex",
  minHeight: "100vh",
  alignItems: "center",
  justifyContent: "center",
  bgcolor: "#2d3f4b",
  px: 2.5,
  color: "#e7edf0",
};

function PageShell({ children }: { children: ReactNode }) {
  return (
    <Box component="main" sx={pageLayoutSx}>
      <Box sx={{ width: "100%", maxWidth: 520, textAlign: "center" }}>
        {children}
      </Box>
    </Box>
  );
}

function PageTitle({ children }: { children: ReactNode }) {
  return (
    <Typography component="h1" variant="h4" sx={{ mb: 2 }}>
      {children}
    </Typography>
  );
}

function ResendFeedback({
  isError,
  isSuccess,
}: {
  isError: boolean;
  isSuccess: boolean;
}) {
  if (isError) {
    return (
      <Typography sx={{ mt: 2, color: "#ffb4ab" }}>
        {messages.VerifyEmailPage.error.resendError}
      </Typography>
    );
  }

  if (isSuccess) {
    return (
      <Typography sx={{ mt: 2, color: "#2dd4bf" }}>
        {messages.VerifyEmailPage.error.resendSuccess}
      </Typography>
    );
  }

  return null;
}

function VerifyEmailPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [verifyEmail, verifyEmailState] = useVerifyEmailMutation();
  const [resendVerificationEmail, resendVerificationEmailState] =
    useResendVerificationEmailMutation();

  const verify = async () => {
    if (!token) return;

    await verifyEmail({ token })
      .unwrap()
      .then(() => router.replace("/project"))
      .catch(() => undefined);
  };

  const resend = () => {
    void resendVerificationEmail().unwrap().catch(() => undefined);
  };

  if (!token) {
    return (
      <PageShell>
        <PageTitle>{messages.VerifyEmailPage.waiting.title}</PageTitle>
        <Typography sx={{ mb: 2 }}>
          {messages.VerifyEmailPage.waiting.accountCreated}
        </Typography>
        <Typography sx={{ color: "#b8c5cb" }}>
          {messages.VerifyEmailPage.waiting.instructions}
        </Typography>
      </PageShell>
    );
  }

  if (verifyEmailState.isError) {
    return (
      <PageShell>
        <PageTitle>{messages.VerifyEmailPage.error.title}</PageTitle>
        <Typography sx={{ mb: 1 }}>
          {messages.VerifyEmailPage.error.instructions}
        </Typography>
        <Typography sx={{ mb: 3 }}>
          {messages.VerifyEmailPage.error.resendPrompt}
        </Typography>
        <Button
          variant="contained"
          onClick={resend}
          disabled={resendVerificationEmailState.isLoading}
          sx={{ mr: 1 }}
        >
          {resendVerificationEmailState.isLoading
            ? messages.VerifyEmailPage.error.resending
            : messages.VerifyEmailPage.error.resendButton}
        </Button>
        <Button variant="contained" onClick={() => router.replace("/")}>
          {messages.VerifyEmailPage.backToLogin}
        </Button>
        <ResendFeedback
          isError={resendVerificationEmailState.isError}
          isSuccess={resendVerificationEmailState.isSuccess}
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageTitle>{messages.VerifyEmailPage.verification.title}</PageTitle>
      <Typography sx={{ mb: 3 }}>
        {messages.VerifyEmailPage.verification.instructions}
      </Typography>
      <Button
        variant="contained"
        onClick={() => void verify()}
        disabled={verifyEmailState.isLoading}
      >
        {verifyEmailState.isLoading ? (
          <>
            <CircularProgress size={18} sx={{ mr: 1, color: "inherit" }} />
            {messages.VerifyEmailPage.verification.verifying}
          </>
        ) : (
          messages.VerifyEmailPage.verification.button
        )}
      </Button>
    </PageShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<CircularProgress />}>
      <VerifyEmailPageContent />
    </Suspense>
  );
}
