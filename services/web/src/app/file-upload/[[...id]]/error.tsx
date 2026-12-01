"use client";

import WrappedButton from "$src/app/components/wrapped-button";
import { messages } from "$src/i18n/messages";
import { getErrorMessage } from "$src/utils/general-helper";
import { Typography } from "@mui/material";
import { SerializedError } from "@reduxjs/toolkit";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";

type ErrorPageProps = {
  error: FetchBaseQueryError | SerializedError;
  retry: VoidFunction;
};

export default function Error({ error, retry }: ErrorPageProps) {
  return (
    <>
      <Typography>{`${messages.FileUpload.errorPrefix} ${getErrorMessage(error)}`}</Typography>
      <WrappedButton content="Try again" onClick={() => retry()} />
    </>
  );
}
