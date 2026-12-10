import fileUpload from "$src/locales/en/file-upload.json";
import fileView from "$src/locales/en/file-view.json";
import projectPage from "$src/locales/en/project-page.json";
import components from "$src/locales/en/components.json";

// The one place UI text is read from. Register each new locale file here.
export const messages = {
  ...fileUpload,
  ...fileView,
  ...components,
  ...projectPage
};

export type Messages = typeof messages;
