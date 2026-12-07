import { useGetVersionsQuery } from "$src/store/nodesApi/nodesApiSlice";
import { getErrorMessage } from "$src/utils/general-helper";
import { MoreVert as MoreVertIcon } from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { useState } from "react";

type VersionSidebarProps = {
  fileId: string;
  open: boolean;
};

const WIDTH = 480;

export default function VersionSidebar({ fileId, open }: VersionSidebarProps) {
  const {
    data: versions,
    isLoading,
    isError,
    error,
  } = useGetVersionsQuery({ id: fileId });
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
        {isError ? (
          <Container className="flex items-center justify-center h-full">
            <Typography>{`Error: ${getErrorMessage(error)}`}</Typography>
          </Container>
        ) : isLoading ? (
          <Container className="flex items-center justify-center h-full">
            <CircularProgress aria-label="loading versions..." />
          </Container>
        ) : (
          <List>
            <Button fullWidth>Upload New Version</Button>
            {versions?.map((v, index) => (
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
                    primary={`Version ${index + 1}`}
                    secondary={
                      <>
                        {v.isCurrent && "Current · "}
                        <span title={v.createdAt}>
                          {new Date(v.createdAt).toDateString()}
                        </span>
                      </>
                    }
                    slotProps={{ primary: { noWrap: true } }}
                    aria-current={v.isCurrent || undefined}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </Drawer>
    </Box>
  );
}
