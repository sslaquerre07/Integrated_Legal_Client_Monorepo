"use client";
import Button from "@mui/material/Button";
import FolderIcon from "@mui/icons-material/Folder";

type ButtonProps = {
  content: string;
  isFolder?: boolean;
  onClick?: () => void;
  disabled?: boolean;
};

export default function WrappedButton({
  content,
  isFolder = false,
  onClick,
  disabled = false,
}: ButtonProps) {
  // "extra" functionality - in case we need a smaller folder button
  const icon = isFolder ? <FolderIcon /> : undefined;
  return (
    <Button
      variant="contained"
      className="whitespace-nowrap rounded-lg bg-white/5 px-3 py-2 font-roboto-mono text-base font-bold text-white"
      disableElevation
      startIcon={icon}
      sx={{
        textTransform: "none",
        "&.Mui-disabled": { 
          opacity: 0.5,
        },
      }}
      onClick={onClick}
      disabled={disabled}
    >
      {content}
    </Button>
  );
}