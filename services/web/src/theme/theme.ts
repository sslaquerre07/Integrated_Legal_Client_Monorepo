// This file defines where the colors go

import { alpha, createTheme } from "@mui/material";
import { company, offBlack, offWhite } from "./brand";
import { buttons } from "./buttons";

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        company,
        primary: { main: company.main, contrastText: "#FFFFFF" },
        secondary: { main: company.accent, contrastText: company.darkest },
        error: { main: "#B91C1C" },
        success: { main: "#166534" },
        background: { default: offWhite, paper: "#FFFFFF" },
        text: { primary: company.darkest, secondary: company.main },
        divider: alpha(company.main, 0.2),
      },
    },
    dark: {
      palette: {
        company,
        primary: { main: offWhite, contrastText: "#000000" },
        secondary: { main: company.accent, contrastText: company.darkest },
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
