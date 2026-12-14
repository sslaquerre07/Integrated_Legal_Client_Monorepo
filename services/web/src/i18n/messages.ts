import foldersPage from "$src/locales/en/folder-page.json";
import fileViewPage from "$src/locales/en/file-page.json";
import dashboardPage from "$src/locales/en/dashboard-page.json";
import homePage from "$src/locales/en/home-page.json";
import loginPage from "$src/locales/en/login-page.json";
import verifyEmailPage from "$src/locales/en/verify-email-page.json";
import projectsPage from "$src/locales/en/projects-page.json";
import components from "$src/locales/en/components.json";

// The one place UI text is read from. Register each new locale file here.
export const messages = {
  ...foldersPage,
  ...fileViewPage,
  ...components,
  ...dashboardPage,
  ...homePage,
  ...loginPage,
  ...verifyEmailPage,
  ...projectsPage,
};

export type Messages = typeof messages;
