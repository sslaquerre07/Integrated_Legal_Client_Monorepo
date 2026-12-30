"use client";

import { useState } from "react";
import { IconButton, Stack, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import WrappedModal from "$src/app/project/components/wrapped-modal";
import WrappedButton from "$src/app/project/components/wrapped-button";
import { useRevokeProjectPermissionMutation } from "$src/store/projectPermissionsApi/projectPermissionsApiSlice";
import { messages } from "$src/i18n/messages";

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
    await revokePermission({ projectId, userId }).unwrap();
    setOpen(false);
  };

  return (
    <>
      <IconButton
        aria-label={`${messages.FoldersPage.permissions.revoke}: ${email}`}
        className="text-white"
        onClick={() => setOpen(true)}
      >
        <DeleteIcon />
      </IconButton>
      <WrappedModal
        title={messages.FoldersPage.permissions.confirmRevokeTitle}
        content={
          <Stack className="gap-6 pt-6">
            <Typography>
              {messages.FoldersPage.permissions.revokeDescription}
            </Typography>
            <Stack
              direction="row"
              className="items-center justify-between gap-3"
            >
              <WrappedButton
                content={messages.FoldersPage.permissions.cancel}
                onClick={() => setOpen(false)}
                disabled={revokeState.isLoading}
              />
              <WrappedButton
                content={messages.FoldersPage.permissions.confirmRevoke}
                onClick={() => void handleRevoke()}
                disabled={revokeState.isLoading}
              />
            </Stack>
          </Stack>
        }
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
