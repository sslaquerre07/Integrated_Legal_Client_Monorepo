import { Card, CardActionArea, Link, Stack, Typography } from "@mui/material";
import { messages } from "$src/i18n/messages";

export default function Home() {
  return (
    <Stack className="bg-company min-h-screen flex flex-col gap-7 p-8 text-white">
      <Typography component="h1" variant="h4" color="inherit">
        {messages.HomePage.title}
      </Typography>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="flex h-24 items-center rounded-lg bg-white/5 text-white">
          <CardActionArea
            component={Link}
            href="/project"
            className="flex min-w-0 flex-1 items-center justify-start gap-3 self-stretch px-3 font-roboto-mono text-xl font-bold"
          >
            {messages.HomePage.viewProjects}
          </CardActionArea>
        </Card>
      </div>
    </Stack>
  );
}
