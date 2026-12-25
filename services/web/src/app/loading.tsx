import { messages } from "$src/i18n/messages";
import { CircularProgress, Stack, Typography } from "@mui/material";

// TODO: Improve the loading screen
export default function Loading() {
  return (
    <Stack spacing={4} className="p-page min-h-screen items-center justify-center">
      <CircularProgress aria-label={messages.FoldersPage.loadingStatus} />
      <Typography variant="h6">{messages.FoldersPage.loadingStatus}</Typography>
    </Stack>
  );
}
