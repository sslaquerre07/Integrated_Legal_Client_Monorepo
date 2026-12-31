"use client";

import { useState } from "react";
import { Button, IconButton, Stack, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useRevokeProjectPermissionMutation } from "$src/store/projectPermissionsApi/projectPermissionsApiSlice";
import { messages } from "$src/i18n/messages";
import WrappedDialog from "$src/app/components/wrapped-dialog";
import { notify } from "$src/utils/notify";

type RevokeUserDialogProps = {
  projectId: string;
  userId: string;
  email: string;
};

export default function RevokeUserDialog({
  projectId,
  userId,
  email,
}: RevokeUserDialogProps) {
  const [open, setOpen] = useState(false);
  const [revokePermission, revokeState] =
    useRevokeProjectPermissionMutation();

  const handleRevoke = async () => {
    try {
      await revokePermission({ projectId, userId }).unwrap();
      notify.success(
        messages.FoldersPage.permissions.revokeNotification.success.replace(
          "{email}",
          email,
        ),
      );
    } catch {
      notify.error(messages.FoldersPage.permissions.revokeNotification.error);
    } finally {
      setOpen(false);
    }
  };

  return (
    <>
      <IconButton
        aria-label={`${messages.FoldersPage.permissions.revoke}: ${email}`}
        onClick={() => setOpen(true)}
      >
        <DeleteIcon />
      </IconButton>
      <WrappedDialog
        title={messages.FoldersPage.permissions.confirmRevokeTitle}
        content={
          <Stack className="gap-6 py-3">
            <Typography>
              {messages.FoldersPage.permissions.revokeDescription}
            </Typography>
          </Stack>
        }
        open={open}
        onClose={() => setOpen(false)}
        actionButton={
          <Button
            onClick={() => void handleRevoke()}
            disabled={revokeState.isLoading}
            variant="outlined"
            color="error"
          >
            {messages.FoldersPage.permissions.confirmRevoke}
          </Button>
        }
      />
    </>
  );
}
