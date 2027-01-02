import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import React from "react";
import { Control, FieldValues, useFormState } from "react-hook-form";
import { messages } from "$src/i18n/messages";

// TODO: Remove old WrappedModal

// A Dialog usually either contains a form,
// or some generic text and confirmation.
// WrappedDialog handles all cases:
// Pass in formId and formControl and it's a FormDialog
// Don't and its a generic Dialog

type WrappedDialogProps<In extends FieldValues, Out> = {
  trigger?: React.ReactNode;
  open: boolean;
  onClose: () => void;
  title: string;
  content: React.ReactNode;
  formId?: string;
  formControl?: Control<In, unknown, Out>;
  actionButton?: React.ReactNode;
};

export default function WrappedDialog<In extends FieldValues, Out>({
  formControl,
  formId,
  ...dialog
}: WrappedDialogProps<In, Out>) {
  if (!formControl) return <DialogLayout {...dialog} />;
  return <FormDialog {...dialog} control={formControl} formId={formId} />;
}

// Only rendered with a form, so useFormState always has a control.
function FormDialog<In extends FieldValues, Out>({
  control,
  formId,
  actionButton,
  ...dialog
}: LayoutProps & {
  control: Control<In, unknown, Out>;
  formId?: string;
  actionButton?: React.ReactNode;
}) {
  const { isSubmitting, isValid, isDirty } = useFormState({ control });
  if (!formId)
    // Developer facing invariant error: no need for localization
    throw new Error(
      "No form ID provided to dialog when you meant to render a form.",
    );
  return (
    <DialogLayout
      {...dialog}
      isSubmitting={isSubmitting}
      actionButton={
        actionButton ?? (
          <Button
            type="submit"
            form={formId}
            variant="contained"
            disabled={!isValid || !isDirty}
            // isDirty is true if the user changed the default value
            loading={isSubmitting}
          >
            {messages.Components.wrappedDialog.submitButton}
          </Button>
        )
      }
    />
  );
}

type LayoutProps = {
  trigger?: React.ReactNode;
  open: boolean;
  onClose: () => void;
  title: string;
  content: React.ReactNode;
};

function DialogLayout({
  trigger,
  open,
  onClose,
  title,
  content,
  isSubmitting = false,
  actionButton,
}: LayoutProps & { isSubmitting?: boolean; actionButton?: React.ReactNode }) {
  return (
    <>
      {trigger}
      <Dialog
        fullWidth
        open={open}
        onClose={!isSubmitting ? onClose : () => {}}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogContent className="py-2">{content}</DialogContent>
        <DialogActions sx={{ justifyContent: "space-between", p: 2 }}>
          <Button variant="outlined" disabled={isSubmitting} onClick={onClose}>
            {messages.Components.wrappedDialog.cancelButton}
          </Button>
          {actionButton}
        </DialogActions>
      </Dialog>
    </>
  );
}
