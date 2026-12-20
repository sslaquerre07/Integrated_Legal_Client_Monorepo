"use client";

import { Suspense, type ReactNode } from "react";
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

function VerifyEmailPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [verifyEmail, verifyEmailState] = useVerifyEmailMutation();
  const [sendVerificationEmail, sendVerificationEmailState] =
    useResendVerificationEmailMutation();

  const verify = async () => {
    if (!token) return;

    await verifyEmail({ token })
      .unwrap()
      .then(() => router.replace("/project"))
      .catch(() => undefined);
  };

  const send = () => {
    void sendVerificationEmail().unwrap().catch(() => undefined);
  };

  if (!token || verifyEmailState.isError) {
    const copy = messages.VerifyEmailPage.send;
    return (
      <PageShell>
        <PageTitle>{copy.title}</PageTitle>
        <Typography sx={{ mb: 3 }}>{copy.instructions}</Typography>
        <Button
          variant="contained"
          onClick={send}
          disabled={sendVerificationEmailState.isLoading}
        >
          {sendVerificationEmailState.isLoading ? copy.sending : copy.button}
        </Button>
        {sendVerificationEmailState.isError && (
          <Typography sx={{ mt: 2, color: "#ffb4ab" }}>
            {copy.error}
          </Typography>
        )}
        {sendVerificationEmailState.isSuccess && (
          <Typography sx={{ mt: 2, color: "#2dd4bf" }}>
            {copy.success}
          </Typography>
        )}
      </PageShell>
    );
  }

  const copy = messages.VerifyEmailPage.verification;
  return (
    <PageShell>
      <PageTitle>{copy.title}</PageTitle>
      <Typography sx={{ mb: 3 }}>{copy.instructions}</Typography>
      <Button
        variant="contained"
        onClick={() => void verify()}
        disabled={verifyEmailState.isLoading}
      >
        {verifyEmailState.isLoading ? (
          <>
            <CircularProgress size={18} sx={{ mr: 1, color: "inherit" }} />
            {copy.verifying}
          </>
        ) : (
          copy.button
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
