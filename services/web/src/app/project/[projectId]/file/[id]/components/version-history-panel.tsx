"use client";

import { useState } from "react";
import {
  CircularProgress,
  IconButton,
  Stack,
  SvgIcon,
  Typography,
} from "@mui/material";
import { messages } from "$src/i18n/messages";
import { useAppDispatch } from "$src/store/hooks";
import { useGetFileVersionsQuery } from "$src/store/nodesApi/nodesApiSlice";
import { setVersionHistoryOpen } from "$src/store/versionHistoryState/versionHistoryStateSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import VersionHistoryItem from "./version-history-item";

interface VersionHistoryPanelProps {
  nodeId: string;
}

export default function VersionHistoryPanel({
  nodeId,
}: VersionHistoryPanelProps) {
  const dispatch = useAppDispatch();
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null,
  );
  const {
    data: versions,
    isLoading,
    isError,
    error,
  } = useGetFileVersionsQuery(nodeId);

  // Temporary: only the current version is listed for now
  const currentVersion = versions?.find((version) => version.isCurrent);
  // The file opens on its current version, so that one starts out selected
  const activeVersionId = selectedVersionId ?? currentVersion?.id;

  const getStatusText = () =>
    isError
      ? `${messages.VersionHistory.loadError} ${getErrorMessage(error)}`
      : messages.VersionHistory.noVersions;

  return (
    <Stack
      component="aside"
      aria-label={messages.VersionHistory.title}
      className="h-full shrink-0 overflow-hidden border-x border-company bg-side-panel"
      sx={{ width: "35%", minWidth: "18rem", maxWidth: "505px" }}
    >
      <Stack
        direction="row"
        className="items-center justify-between border-b border-company py-2 pl-2 pr-8"
      >
        <IconButton
          aria-label={messages.VersionHistory.collapse}
          className="h-6 w-6 rounded-[7px] p-0 text-[#d9d9d9]"
          onClick={() => dispatch(setVersionHistoryOpen(false))}
        >
          <SvgIcon
            sx={{ fill: "none", stroke: "currentColor", strokeWidth: 2 }}
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M15 3v18" />
          </SvgIcon>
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
          <CircularProgress size="1.5rem" className="text-highlighted" />
        ) : currentVersion && !isError ? (
          <Stack component="ul">
            <VersionHistoryItem
              version={currentVersion}
              isSelected={currentVersion.id === activeVersionId}
              onSelect={setSelectedVersionId}
            />
          </Stack>
        ) : (
          <Typography className="font-roboto-mono text-xs text-light-company">
            {getStatusText()}
          </Typography>
        )}
      </Stack>
    </Stack>
  );
}
