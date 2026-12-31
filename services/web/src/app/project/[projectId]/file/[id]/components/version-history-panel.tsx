"use client";

import {
  CircularProgress,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { messages } from "$src/i18n/messages";
import { useAppDispatch } from "$src/store/hooks";
import { useGetFileVersionsQuery } from "$src/store/nodesApi/nodesApiSlice";
import { setVersionHistoryOpen } from "$src/store/pdfViewerState/pdfViewerStateSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import VersionHistoryItem from "./version-history-item";

interface VersionHistoryPanelProps {
  nodeId: string;
  selectedVersionId?: string;
  onSelectVersion: (versionId: string) => void;
}

export default function VersionHistoryPanel({
  nodeId,
  selectedVersionId,
  onSelectVersion,
}: VersionHistoryPanelProps) {
  const dispatch = useAppDispatch();
  const {
    data: versions,
    isLoading,
    isError,
    error,
  } = useGetFileVersionsQuery(nodeId);

  const activeVersionId =
    selectedVersionId ?? versions?.find((version) => version.isCurrent)?.id;

  const handleSelect = (versionId: string) => {
    if (versionId !== activeVersionId) onSelectVersion(versionId);
  };

  const getStatusText = () =>
    isError
      ? `${messages.VersionHistory.loadError} ${getErrorMessage(error)}`
      : messages.VersionHistory.noVersions;

  return (
    <Stack
      component="aside"
      aria-label={messages.VersionHistory.title}
      className="h-full shrink-0 overflow-hidden border-x border-company bg-company-darkest"
      sx={{ width: "35%", minWidth: "18rem", maxWidth: "505px" }}
    >
      <Stack
        direction="row"
        className="h-[57px] shrink-0 items-center justify-between border-b border-company pl-2 pr-8"
      >
        <IconButton
          aria-label={messages.VersionHistory.collapse}
          className="h-6 w-6 rounded-[7px] p-0 text-white"
          onClick={() => dispatch(setVersionHistoryOpen(false))}
        >
          <ChevronRightIcon />
        </IconButton>
        <Typography
          component="h2"
          className="font-roboto-mono text-2xl font-bold text-white"
        >
          {messages.VersionHistory.title}
        </Typography>
      </Stack>

      <Stack className="min-h-0 flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <CircularProgress size="1.5rem" className="text-(--mui-palette-company-accent)" />
        ) : versions?.length && !isError ? (
          <Stack component="ul" className="gap-2">
            {versions.map((version) => (
              <VersionHistoryItem
                key={version.id}
                version={version}
                isSelected={version.id === activeVersionId}
                onSelect={handleSelect}
              />
            ))}
          </Stack>
        ) : (
          <Typography className="font-roboto-mono text-xs text-company-light">
            {getStatusText()}
          </Typography>
        )}
      </Stack>
    </Stack>
  );
}
