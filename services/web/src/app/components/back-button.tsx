import { messages } from "$src/i18n/messages";
import { ArrowBack } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { useRouter } from "next/navigation";

type BackButtonProps = {
  goBackToWhere?: string;
};

// Navigates to the previous page unless a custom function is passed to it.
export default function BackButton({ goBackToWhere }: BackButtonProps) {
  const router = useRouter();
  const handleGoBack = () => {
    if (!goBackToWhere) 
      router.back();
    else
      router.push(goBackToWhere);
  };
  return (
    <IconButton
      aria-label={messages.Components.backButton}
      size="medium"
      className="h-12 w-12 rounded-lg bg-teal-400/5 text-white"
      onClick={handleGoBack}
    >
      <ArrowBack />
    </IconButton>
  );
}
