"use client";

import { Card, CardActionArea, Typography } from "@mui/material";
import type { VersionDto } from "@repo/types";
import { messages } from "$src/i18n/messages";
import { formatDateTime } from "$src/utils/general-helper";

interface VersionHistoryItemProps {
  version: VersionDto;
  isSelected: boolean;
  onSelect: (versionId: string) => void;
}

export default function VersionHistoryItem({
  version,
  isSelected,
  onSelect,
}: VersionHistoryItemProps) {
  return (
    <Card
      component="li"
      elevation={0}
      className={`rounded-lg text-white ${isSelected ? "bg-company" : "bg-transparent"}`}
    >
      <CardActionArea
        aria-pressed={isSelected}
        onClick={() => onSelect(version.id)}
        className="flex flex-col items-start gap-2 px-6 py-4"
      >
        <Typography
          component="span"
          className="font-roboto-mono font-bold leading-[normal]"
        >
          {formatDateTime(version.createdAt)}
        </Typography>
        {version.isCurrent && (
          <Typography
            component="span"
            className="font-roboto-mono text-xs text-light-company"
          >
            {messages.VersionHistory.currentVersion}
          </Typography>
        )}
      </CardActionArea>
    </Card>
  );
}
