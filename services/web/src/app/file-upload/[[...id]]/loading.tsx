import { messages } from "$src/i18n/messages";
import { CircularProgress, Stack, Typography } from "@mui/material";

// TODO: Improve the loading screen
export default function FileUploadLoading() {
  return (
    <Stack className="bg-company min-h-screen text-white p-8 flex justify-center items-center flex-col gap-7">
      <CircularProgress aria-label={messages.FileUpload.loadingStatus} />
      <Typography>{messages.FileUpload.loadingStatus}</Typography>
    </Stack>
  );
}
