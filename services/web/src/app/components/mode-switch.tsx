'use client';

import { Button } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { messages } from "$src/i18n/messages";
import { usePathname } from "next/navigation";

// TODO: implement dark/light mode for file page - also has "dark" class on root element in page.tsx
const FILE_PAGE = /^\/project\/[^/]+\/file\//;

export function ModeSwitch() {
  const { mode, setMode } = useColorScheme();
  const pathname = usePathname();
  if (!mode || FILE_PAGE.test(pathname)) return null;
  const isDarkMode = mode == 'dark';

  return (
    <Button
      type="button"
      onClick={() => setMode(isDarkMode ? 'light' : 'dark')}
      className="fixed bottom-4 left-1/2 z-[2000] -translate-x-1/2 cursor-pointer rounded-full bg-black px-4 py-2 text-xs text-white"
    >
      {messages.Components.modeSwitch.switchTo} {isDarkMode ? messages.Components.modeSwitch.light : messages.Components.modeSwitch.dark}
    </Button>
  );
}