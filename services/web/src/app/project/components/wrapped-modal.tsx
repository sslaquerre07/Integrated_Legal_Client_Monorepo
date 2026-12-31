import * as React from "react";
import Box from "@mui/material/Box";

import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "80%",
  maxWidth: 800,
  maxHeight: "80vh",
  overflow: "hidden",
  boxShadow: 24,
  p: 4,
};

type WrappedModalProps = {
  title: string;
  content: React.ReactNode;
  open: boolean;
  onClose: () => void;
};

export default function WrappedModal({
  title,
  content,
  open,
  onClose,
}: WrappedModalProps) {
  return (
    <Modal open={open} onClose={onClose} aria-labelledby="modal-title">
        <Box sx={style} className="bg-company rounded-lg">
          <Typography
            id="modal-title"
            variant="h6"
            component="h2"
            className="font-roboto-mono text-xl font-bold"
          >
            {title}
          </Typography>
          {content}
        </Box>
    </Modal>
  );
}
