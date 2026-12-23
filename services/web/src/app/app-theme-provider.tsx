// The provider needs the 'use client' indicator, which shouldn't appear in a layout.tsx file
"use client";

import { theme } from "$src/theme/theme";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ModeSwitch } from "$src/app/components/mode-switch";

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme} defaultMode="dark">
      <CssBaseline />
      {children}
      <ModeSwitch />
    </ThemeProvider>
  );
}
