import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";
import { makeStore } from "$src/store/store";
import { theme } from "$src/theme/theme";

type Options = { store?: ReturnType<typeof makeStore> };

export function renderWithProviders(
  ui: ReactElement,
  { store = makeStore() }: Options = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      </Provider>
    );
  }
  return { store, ...render(ui, { wrapper: Wrapper }) };
}