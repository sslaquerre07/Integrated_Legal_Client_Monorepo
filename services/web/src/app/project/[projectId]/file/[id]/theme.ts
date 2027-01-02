import type { ThemeConfig } from "@embedpdf/viewer-react";

const css = (name: string) => `var(--${name})`;

export const theme: ThemeConfig = {
  tokens: {
    radius: "16px",
    font: css("font-roboto-mono"),
    accent: css("mui-palette-company-accent"),
    background: css("mui-palette-company-main"),
    surface: "#2e4050",
    "surface-raised": "#22313d",
    text: "#ffffff",
    "text-muted": "rgba(255, 255, 255, 0.7)",
    border: "rgba(255, 255, 255, 0.15)",
    hover: "rgba(255, 255, 255, 0.08)",
    canvas: css("mui-palette-company-main"),
  },
};
