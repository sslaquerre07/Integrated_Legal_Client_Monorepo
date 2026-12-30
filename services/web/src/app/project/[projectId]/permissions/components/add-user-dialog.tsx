"use client";

import { useMemo, useState } from "react";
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
} from "@mui/material";
import type { ProjectPermissionUserDto } from "@repo/types";
import WrappedModal from "$src/app/project/components/wrapped-modal";
import WrappedButton from "$src/app/project/components/wrapped-button";
import { useSearchUsersQuery } from "$src/store/usersApi/usersApiSlice";
import { useGrantProjectPermissionMutation } from "$src/store/projectPermissionsApi/projectPermissionsApiSlice";
import { messages } from "$src/i18n/messages";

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
  const [selectedUsers, setSelectedUsers] = useState<
    ProjectPermissionUserDto[]
  >([]);
  const [grantPermission, grantState] =
    useGrantProjectPermissionMutation();
  const { data: searchResults = [], isFetching } = useSearchUsersQuery(
    { email },
    { skip: email.trim().length === 0 },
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
    setOpen(false);
  };

  const handleAdd = async () => {
    await Promise.all(
      selectedUsers.map(({ id }) =>
        grantPermission({ projectId, userId: id }).unwrap(),
      ),
    );
    setSelectedUsers([]);
    setEmail("");
    setOpen(false);
  };

  return (
    <>
      <WrappedButton
        content={messages.FoldersPage.permissions.addUser}
        onClick={() => setOpen(true)}
      />
      <WrappedModal
        title={messages.FoldersPage.permissions.addUser}
        content={
          <Stack className="h-[70vh] min-h-0 gap-4 pt-6">
            <TextField
              label={messages.FoldersPage.permissions.searchByEmail}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="[&_input]:text-white [&_label]:text-white"
              fullWidth
            />
            {selectedUsers.length > 0 ? (
              <Stack direction="row" className="flex-wrap gap-2">
                {selectedUsers.map((user) => (
                  <Chip
                    key={user.id}
                    label={user.email}
                    onDelete={() => handleRemove(user.id)}
                    className="bg-teal-400/10 text-white"
                  />
                ))}
              </Stack>
            ) : null}
            <Divider className="bg-white/10" />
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
                {searchResults.length === 0 && email.trim() ? (
                  <ListItem>
                    <ListItemText
                      primary={messages.FoldersPage.permissions.noSearchResults}
                    />
                  </ListItem>
                ) : null}
              </List>
            )}
            <Stack
              direction="row"
              className="mt-auto items-center justify-between gap-3"
            >
              <Stack className="items-start">
                <WrappedButton
                  content={messages.FoldersPage.permissions.cancel}
                  onClick={handleClose}
                />
              </Stack>
              <Stack className="items-end">
                <WrappedButton
                  content={messages.FoldersPage.permissions.add}
                  onClick={() => void handleAdd()}
                  disabled={selectedUsers.length === 0 || grantState.isLoading}
                />
              </Stack>
            </Stack>
          </Stack>
        }
        open={open}
        onClose={handleClose}
      />
    </>
  );
}
