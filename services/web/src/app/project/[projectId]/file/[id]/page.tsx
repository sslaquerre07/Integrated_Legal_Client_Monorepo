"use client";

import { Stack, Typography } from "@mui/material";
import BackButton from "$src/app/project/components/back-button";
import { useGetFileContentQuery } from "$src/store/nodesApi/nodesApiSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import { messages } from "$src/i18n/messages";
import { useParams } from "next/navigation";
import { FileViewProps } from "./page.types";
import { PDFViewer, ToolbarItem } from "@embedpdf/viewer-react";
import { config } from "$src/app/project/[projectId]/file/[id]/config";
import { theme } from "$src/app/project/[projectId]/file/[id]/theme";
import { useAppDispatch, useAppSelector } from "$src/store/hooks";
import { toggleVersionHistoryOpen } from "$src/store/versionHistoryState/versionHistoryStateSlice";
import VersionHistoryPanel from "./components/version-history-panel";

export default function FileViewPage() {
  const dispatch = useAppDispatch();
  const isVersionHistoryOpen = useAppSelector(
    (state) => state.versionHistoryState.isVersionHistoryOpen,
  );
  const { projectId, id } = useParams<FileViewProps>();
  const { data: fileUrl, isError, error } = useGetFileContentQuery({
    id: id,
    projectId: projectId,
  });

  const getStatusText = () =>
    isError
      ? `${messages.FileViewPage.errorPrefix} ${getErrorMessage(error)}`
      : messages.FileViewPage.loadingStatus;

  return (
    <Stack className="bg-company h-screen text-white">
      {fileUrl ? (
        <Stack direction="row" className="flex-1 min-h-0">
          <Stack className="flex-1 min-h-0">
            <PDFViewer
              src={fileUrl}
              {...config}
              appState={{
                toggleVersionHistory: () =>
                  dispatch(toggleVersionHistoryOpen()),
                isVersionHistoryOpen,
              }}
              theme={theme}
              style={{ height: "100%", width: "100%" }}
            >
              <ToolbarItem id="back">
                <BackButton />
              </ToolbarItem>
            </PDFViewer>
          </Stack>
          {isVersionHistoryOpen && <VersionHistoryPanel nodeId={id} />}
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
