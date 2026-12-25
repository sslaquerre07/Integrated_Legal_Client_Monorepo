"use client";

import { messages } from "$src/i18n/messages";
import { getErrorMessage } from "$src/utils/general-helper";
import { Button, Stack, Typography } from "@mui/material";
import { SerializedError } from "@reduxjs/toolkit";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";

type ErrorPageProps = {
  error: FetchBaseQueryError | SerializedError;
  retry: () => void;
};

export default function Error({ error, retry }: ErrorPageProps) {
  return (
    <Stack
      spacing={4}
      className="min-h-screen p-8 justify-center items-center"
    >
      <Typography
        className="max-w-xl"
        variant="h6"
      >{`${messages.FoldersPage.errorPrefix} ${getErrorMessage(error)}`}</Typography>
      <Button variant="contained" onClick={() => retry()}>
        {messages.FoldersPage.retryButtonContent}
      </Button>
    </Stack>
  );
}
