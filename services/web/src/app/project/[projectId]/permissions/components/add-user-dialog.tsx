"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CircularProgress,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Button,
} from "@mui/material";
import type { ProjectPermissionUserDto } from "@repo/types";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import { useSearchUsersQuery } from "$src/store/usersApi/usersApiSlice";
import { useGrantProjectPermissionMutation } from "$src/store/projectPermissionsApi/projectPermissionsApiSlice";
import { messages } from "$src/i18n/messages";
import { notify } from "$src/utils/notify";

type AddUserDialogProps = {
  projectId: string;
  existingUsers: ProjectPermissionUserDto[];
};

export default function AddUserDialog({
  projectId,
  existingUsers,
}: AddUserDialogProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [debouncedEmail, setDebouncedEmail] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<
    ProjectPermissionUserDto[]
  >([]);
  const [grantPermission, grantState] =
    useGrantProjectPermissionMutation();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedEmail(email);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [email]);

  const { data: searchResults = [], isFetching } = useSearchUsersQuery(
    { email: debouncedEmail },
    { skip: debouncedEmail.trim().length === 0 },
  );

  const existingUserIds = useMemo(
    () => new Set(existingUsers.map(({ id }) => id)),
    [existingUsers],
  );

  const handleSelect = (user: ProjectPermissionUserDto) => {
    setSelectedUsers((users) =>
      users.some(({ id }) => id === user.id) ? users : [...users, user],
    );
  };

  const handleRemove = (userId: string) => {
    setSelectedUsers((users) => users.filter(({ id }) => id !== userId));
  };

  const handleClose = () => {
    setSelectedUsers([]);
    setEmail("");
    setDebouncedEmail("");
    setOpen(false);
  };

  const handleAdd = async () => {
    const results = await Promise.allSettled(
      selectedUsers.map(({ id }) =>
        grantPermission({ projectId, userId: id }).unwrap(),
      ),
    );
    const successfulCount = results.filter(
      ({ status }) => status === "fulfilled",
    ).length;
    const failedUsers = selectedUsers.filter(
      (_, index) => results[index].status === "rejected",
    );

    if (successfulCount === selectedUsers.length) {
      notify.success(
        messages.FoldersPage.permissions.addNotification.success.replace(
          "{count}",
          String(successfulCount),
        ),
      );
      setSelectedUsers([]);
      setEmail("");
      setDebouncedEmail("");
      setOpen(false);
    } else if (successfulCount === 0) {
      notify.error(messages.FoldersPage.permissions.addNotification.error);
    } else {
      notify.error(
        messages.FoldersPage.permissions.addNotification.partial.replace(
          "{successCount}",
          String(successfulCount),
        ).replace("{totalCount}", String(selectedUsers.length)),
      );
      setSelectedUsers(failedUsers);
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outlined">
        {messages.FoldersPage.permissions.addUser}
      </Button>
      <WrappedDialog
        title={messages.FoldersPage.permissions.addUser}
        content={
          <Stack className="h-[70vh] min-h-0 gap-4 pt-6">
            <TextField
              label={messages.FoldersPage.permissions.searchByEmail}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              fullWidth
            />
            {selectedUsers.length > 0 ? (
              <Stack direction="row" className="flex-wrap gap-2">
                {selectedUsers.map((user) => (
                  <Chip
                    key={user.id}
                    label={user.email}
                    onDelete={() => handleRemove(user.id)}
                  />
                ))}
              </Stack>
            ) : null}
            <Divider />
            {isFetching ? (
              <Stack className="flex items-center justify-center py-8">
                <CircularProgress
                  aria-label={messages.FoldersPage.permissions.searchLoading}
                />
              </Stack>
            ) : (
              <List className="min-h-0 flex-1 overflow-y-auto">
                {searchResults.map((user) => {
                  const alreadyAdded = existingUserIds.has(user.id);
                  const selected = selectedUsers.some(
                    ({ id }) => id === user.id,
                  );
                  return (
                    <ListItem key={user.id} disablePadding>
                      <ListItemButton
                        disabled={
                          alreadyAdded || selected || grantState.isLoading
                        }
                        onClick={() => handleSelect(user)}
                      >
                        <ListItemText
                          primary={user.email}
                          secondary={
                            alreadyAdded
                              ? messages.FoldersPage.permissions.alreadyAdded
                              : undefined
                          }
                        />
                      </ListItemButton>
                    </ListItem>
                  );
                })}
                {searchResults.length === 0 && debouncedEmail.trim() ? (
                  <ListItem>
                    <ListItemText
                      primary={messages.FoldersPage.permissions.noSearchResults}
                    />
                  </ListItem>
                ) : null}
              </List>
            )}
          </Stack>
        }
        open={open}
        onClose={handleClose}
        actionButton={
          <Button
            onClick={() => void handleAdd()}
            disabled={selectedUsers.length === 0 || grantState.isLoading}
            variant="outlined"
          >
            {messages.FoldersPage.permissions.add}
          </Button>
        }
      />
    </>
  );
}
