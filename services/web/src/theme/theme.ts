// This file defines where the colors go

import { alpha, createTheme } from "@mui/material";
import { company, offBlack, offWhite } from "./brand";
import { buttons } from "$src/theme/components/buttons";

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        company,
        primary: { main: company.main, contrastText: "#FFFFFF" },
        secondary: { main: "rgb(255, 0, 0)", contrastText: "rgb(0, 0, 255)" },
        error: { main: "#B91C1C" },
        success: { main: "#166534" },
        background: { default: offWhite, paper: company.lightest },
        text: { primary: "#000000", secondary: company.main },
        divider: alpha(company.main, 0.2),
      },
    },
    dark: {
      palette: {
        company,
        primary: { main: company.accent, contrastText: company.darkest },
        secondary: { main: "rgb(255, 0, 0)", contrastText: "rgb(0, 255, 0)" },
        error: { main: "#FCA5A5" },
        success: { main: "#86EFAC" },
        background: { default: offBlack, paper: company.dark },
        text: { primary: "#FFFFFF", secondary: "#C2D0D6" },
        divider: alpha(company.light, 0.25),
      },
    },
  },
  focusVisible: true,
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "var(--font-roboto-mono), monospace",
    button: { textTransform: "none" },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    ...buttons,
  },
});
