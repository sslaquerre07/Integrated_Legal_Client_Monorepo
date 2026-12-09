"use client";

import { Stack, Typography } from "@mui/material";
import BackButton from "$src/app/components/back-button";
import { use } from "react";
import { useGetFileContentQuery } from "$src/store/nodesApi/nodesApiSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import { messages } from "$src/i18n/messages";
import { PDFViewer, ToolbarItem } from "@embedpdf/viewer-react";
import { config } from "$src/app/file-view/[id]/config";
import { theme } from "$src/app/file-view/[id]/theme";
type FileViewPageProps = {
  params: Promise<{ id: string }>;
};

export default function FileViewPage({ params }: FileViewPageProps) {
  const { id: fileId } = use(params);
  const { data: fileUrl, isError, error } = useGetFileContentQuery({
    id: fileId,
  });

  const getStatusText = () =>
    isError
      ? `${messages.FileView.errorPrefix} ${getErrorMessage(error)}`
      : messages.FileView.loadingStatus;

  return (
    <Stack className="bg-company h-screen text-white">
      {fileUrl ? (
        <Stack className="flex-1 min-h-0">
          <PDFViewer
            src={fileUrl}
            {...config}
            theme={theme}
            style={{ height: "100%", width: "100%" }}
          >
            <ToolbarItem id="back">
              <BackButton />
            </ToolbarItem>
          </PDFViewer>
        </Stack>
      ) : (
        <Stack className="flex-row items-center p-1 gap-5">
          <BackButton />
          <Typography className="font-bold font-roboto-mono text-xl">{getStatusText()}</Typography>
        </Stack>
      )}
    </Stack>
  );
}
