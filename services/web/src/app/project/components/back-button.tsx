"use client";

import { messages } from "$src/i18n/messages";
import { ArrowBack as ArrowBackIcon } from "@mui/icons-material";
import { Button, IconButton } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";

type BackButtonProps = {
  goBackToWhere?: string;
  text?: string;
};

export default function BackButton({ goBackToWhere, text }: BackButtonProps) {
  const router = useRouter();
  const action = goBackToWhere
    ? { component: Link, href: goBackToWhere }
    : { onClick: () => router.back() };

  if (text) {
    return (
      <Button size="large" {...action} startIcon={<ArrowBackIcon />}>
        {text}
      </Button>
    );
  }

  return (
    <IconButton {...action} aria-label={messages.Components.backButton}>
      <ArrowBackIcon />
    </IconButton>
  );
}
