import foldersPage from "$src/locales/en/folder-page.json";
import fileViewPage from "$src/locales/en/file-page.json";
import loginPage from "$src/locales/en/login-page.json";
import verifyEmailPage from "$src/locales/en/verify-email-page.json";
import projectsPage from "$src/locales/en/projects-page.json";
import components from "$src/locales/en/components.json";
import dashBoardPage from "$src/locales/en/dashboard-page.json";

// The one place UI text is read from. Register each new locale file here.
export const messages = {
  ...foldersPage,
  ...fileViewPage,
  ...components,
  ...loginPage,
  ...verifyEmailPage,
  ...projectsPage,
  ...dashBoardPage,
};

export type Messages = typeof messages;
