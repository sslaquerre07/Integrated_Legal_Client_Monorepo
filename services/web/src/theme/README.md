# Theme

Our MUI theme: colours, fonts and component styles, in light and dark.
The theme doesn't dictate where the components sit, use tailwind or sx classes for that.

## Files

| File         | What goes in it                                         |
| ------------ | ------------------------------------------------------- |
| `brand.ts`   | Contains the raw colours (Hex codes).                   |
| `theme.ts`   | Describes where each colour is used, in light and dark. |
| `buttons.ts` | Describes Button styles.                                |

## New to MUI theming?

Start here, in this order:

1. [How to customize](https://mui.com/material-ui/customization/how-to-customize/): when to use `sx`, `styled()` or the theme
2. [Theming](https://mui.com/material-ui/customization/theming/): what a theme is and what goes in it
3. [Themed components](https://mui.com/material-ui/customization/theme-components/): how our button styles work (`styleOverrides`, `variants`)

Keep these open while you work:

- [System properties](https://mui.com/system/properties/): cheat sheet of `sx` shorthands and the theme values they use
- [Default theme viewer](https://mui.com/material-ui/customization/default-theme/): every theme value and its default
- [CSS theme variables](https://mui.com/material-ui/customization/css-theme-variables/usage/): the `--mui-…` variables and `theme.vars`
- [Tailwind v4 with MUI](https://mui.com/material-ui/integrations/tailwindcss/tailwindcss-v4/): how the two work together

> Many tutorials online use old MUI versions. Skip any that mention `makeStyles`, `createMuiTheme` or `CssVarsProvider`.