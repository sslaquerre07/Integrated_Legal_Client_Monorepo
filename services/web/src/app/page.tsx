import { Card, CardActionArea, Link } from "@mui/material";

export default function Home() {
  return (
    <main className="bg-company min-h-screen p-8 text-white">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="flex h-24 items-center rounded-lg bg-white/5 text-white">
          <CardActionArea
            component={Link}
            href="/project"
            className="flex min-w-0 flex-1 items-center justify-start gap-3 self-stretch px-3 font-roboto-mono text-xl font-bold"
          >
            View Projects
          </CardActionArea>
        </Card>
      </div>
    </main>
  );
}
