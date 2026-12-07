import { MoreVert as MoreVertIcon } from "@mui/icons-material";
import {
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import { useState } from "react";

type Version = {
  id: string;
  name?: string;
  createdAt: string;
  isCurrent: boolean;
};

// TODO: Remove hardcodes once hooked up
const HARDCODED_VERSIONS: Version[] = [
  {
    id: "1",
    name: "Version 1",
    createdAt: "2026-12-05T20:38:53.320Z",
    isCurrent: false,
  },
  {
    id: "2",
    name: "Version 2",
    createdAt: "2026-13-05T20:38:53.320Z",
    isCurrent: false,
  },
  {
    id: "3",
    name: "Version 3",
    createdAt: "2026-14-05T20:38:53.320Z",
    isCurrent: true,
  },
];

type VersionSidebarProps = {
  open: boolean;
};

const WIDTH = 480;

export default function VersionSidebar({ open }: VersionSidebarProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function onSelect(id: string) {
    setSelectedId(id);
  }
  // TODO: Remove all hardcoded objects and strings from this page
  return (
    <Box component="nav">
      <Drawer
        variant="persistent"
        anchor="right"
        open={open}
        slotProps={{ paper: { sx: { width: WIDTH } } }}
      >
        <List>
          {HARDCODED_VERSIONS.map((v) => (
            <ListItem
              key={v.id}
              disablePadding
              secondaryAction={
                <IconButton edge="end" aria-label="Version actions">
                  <MoreVertIcon />
                </IconButton>
              }
            >
              <ListItemButton
                selected={v.id === selectedId}
                onClick={() => onSelect(v.id)}
              >
                <ListItemText
                  primary={v.name?.trim() || `Version ${v.id}`}
                  secondary={
                    <>
                      {v.isCurrent && "Current · "}
                      <span title={v.createdAt}>{v.createdAt}</span>
                    </>
                  }
                  slotProps={{ primary: { noWrap: true } }}
                  aria-current={v.isCurrent || undefined}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
    </Box>
  );
}
