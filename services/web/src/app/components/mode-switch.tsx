'use client';

import { useColorScheme } from '@mui/material/styles';

export function ModeSwitch() {
  const { mode, setMode } = useColorScheme();
  if (!mode) return null;

  const next = mode === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      onClick={() => setMode(next)}
      className="fixed bottom-4 left-1/2 z-[2000] -translate-x-1/2 cursor-pointer rounded-full bg-black px-4 py-2 text-xs text-white"
    >
      Switch to {next}
    </button>
  );
}