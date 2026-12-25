// This file define what the colours are.
export const company = {
  lightest: "#DCE5E9",
  light: "#9EB4BD",
  main: "#394E5E",
  dark: "#2D3D4A",
  darkest: "#1E293B",
  accent: "#2DD4BF",
};

// export const offBlack = "#111827";
export const offBlack = "#101618";
export const offWhite = "#F4F7F8";

// Allows us to use company colors directly in-app if need be
declare module "@mui/material/styles" {
  interface Palette {
    company: typeof company;
  }
  interface PaletteOptions {
    company?: typeof company;
  }
}
