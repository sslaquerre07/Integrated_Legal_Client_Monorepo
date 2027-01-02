"use client";

import { useEffect, useRef, useState } from "react";
import { Stack, Typography } from "@mui/material";
import BackButton from "$src/app/project/components/back-button";
import { useGetFileContentQuery } from "$src/store/nodesApi/nodesApiSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import { messages } from "$src/i18n/messages";
import { useParams } from "next/navigation";
import { FileViewProps } from "./page.types";
import type { Viewer } from "@embedpdf/viewer-chrome";
import { PDFViewer, ToolbarItem } from "@embedpdf/viewer-react";
import { config } from "$src/app/project/[projectId]/file/[id]/config";
import { theme } from "$src/app/project/[projectId]/file/[id]/theme";
import { useAppDispatch, useAppSelector } from "$src/store/hooks";
import {
  setPageNumber,
  toggleCommentPageOpen,
  toggleVersionHistoryOpen,
} from "$src/store/pdfViewerState/pdfViewerStateSlice";
import CommentsPanel from "./components/comments-panel";
import VersionHistoryPanel from "./components/version-history-panel";

export default function FileViewPage() {
  const dispatch = useAppDispatch();
  const isCommentPageOpen = useAppSelector(
    (state) => state.pdfViewerState.isCommentPageOpen,
  );
  const isVersionHistoryOpen = useAppSelector(
    (state) => state.pdfViewerState.isVersionHistoryOpen,
  );

  const [hasOpenedComments, setHasOpenedComments] = useState(false);
  if (isCommentPageOpen && !hasOpenedComments) setHasOpenedComments(true);

  const stopWatchingPage = useRef<(() => void) | undefined>(undefined);

  const subscribeToPageChanges = (viewer: Viewer) => {
    stopWatchingPage.current?.();
    stopWatchingPage.current = viewer.watch(
      () => viewer.tryGet("stage")?.getCurrentPageIndex() ?? 0,
      (pageIndex) => dispatch(setPageNumber(pageIndex + 1)),
      { immediate: true },
    );
  };
  useEffect(() => {
    return () => {
      stopWatchingPage.current?.();
      stopWatchingPage.current = undefined;
    };
  }, []);

  const { projectId, id } = useParams<FileViewProps>();
  const [selectedVersionId, setSelectedVersionId] = useState<string>();
  const { data: fileUrl, isError, error } = useGetFileContentQuery({
    id: id,
    projectId: projectId,
    version: selectedVersionId,
  });

  const getStatusText = () =>
    isError
      ? `${messages.FileViewPage.errorPrefix} ${getErrorMessage(error)}`
      : messages.FileViewPage.loadingStatus;

  return (
    <Stack direction="row" className="dark bg-company h-screen text-white">
      <Stack className="flex-1 min-h-0">
        {fileUrl && !isError ? (
          <PDFViewer
            src={fileUrl}
            {...config}
            appState={{
              toggleComments: () => dispatch(toggleCommentPageOpen()),
              isCommentPageOpen,
              toggleVersionHistory: () =>
                dispatch(toggleVersionHistoryOpen()),
              isVersionHistoryOpen,
            }}
            onReady={subscribeToPageChanges}
            theme={theme}
            style={{ height: "100%", width: "100%" }}
          >
            <ToolbarItem id="back">
              <BackButton />
            </ToolbarItem>
          </PDFViewer>
        ) : (
          <Stack className="flex-row items-center p-1 gap-5">
            <BackButton />
            <Typography className="font-bold font-roboto-mono text-xl">{getStatusText()}</Typography>
          </Stack>
        )}
      </Stack>
      {hasOpenedComments && (
        <div className="contents" hidden={!isCommentPageOpen}>
          <CommentsPanel nodeId={id} />
        </div>
      )}
      {isVersionHistoryOpen && (
        <VersionHistoryPanel
          nodeId={id}
          selectedVersionId={selectedVersionId}
          onSelectVersion={setSelectedVersionId}
        />
      )}
    </Stack>
  );
}
