import { Typography } from "@mui/material";
import { messages } from "$src/i18n/messages";
import { COMMENT_MAX_LENGTH } from "$src/app/project/[projectId]/file/[id]/constants";

interface CharacterCountProps {
  content: string;
}

export default function CharacterCount({ content }: CharacterCountProps) {
  return (
    <Typography sx={{ color: "rgba(255,255,255,.65)", fontSize: ".75rem" }}>
      {messages.Comments.characterCount
        .replace("{count}", String(content.length))
        .replace("{max}", String(COMMENT_MAX_LENGTH))}
    </Typography>
  );
}
