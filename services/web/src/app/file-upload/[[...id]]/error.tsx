"use client";

import WrappedButton from "$src/app/components/wrapped-button";
import { messages } from "$src/i18n/messages";
import { getErrorMessage } from "$src/utils/general-helper";
import { Stack, Typography } from "@mui/material";
import { SerializedError } from "@reduxjs/toolkit";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";

type ErrorPageProps = {
  error: FetchBaseQueryError | SerializedError;
  retry: () => void;
};

export default function FileUploadError({ error, retry }: ErrorPageProps) {
  return (
    <Stack className="bg-company min-h-screen text-white p-8 flex justify-center items-center flex-col gap-7">
      <Typography>{`${messages.FileUpload.errorPrefix} ${getErrorMessage(error)}`}</Typography>
      <WrappedButton
        content={messages.FileUpload.retryButtonContent}
        onClick={() => retry()}
      />
    </Stack>
  );
}
