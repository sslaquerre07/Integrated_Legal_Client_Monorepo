import { Components, Theme } from "@mui/material";

export const buttons: Components<Theme> = {
  MuiButton: {
    defaultProps: {},
    styleOverrides: {
      root: {
        textTransform: "none",
      },
    },
  },
};
