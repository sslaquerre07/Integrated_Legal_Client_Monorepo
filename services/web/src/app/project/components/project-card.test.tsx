import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useDeleteProjectMutation, useRenameProjectMutation } from "$src/store/projectsApi/projectsApiSlice";
import { messages } from "$src/i18n/messages";
import { ProjectCard } from "./project-card";
import { ProjectDto } from "@repo/types";

jest.mock("$src/store/projectsApi/projectsApiSlice", () => {
  const actual = jest.requireActual("$src/store/projectsApi/projectsApiSlice");
  return {
    ...actual,
    useDeleteProjectMutation: jest.fn(),
    useRenameProjectMutation: jest.fn(),
  };
});

const mockUseDeleteProjectMutation = useDeleteProjectMutation as jest.Mock;
const mockUseRenameProjectMutation = useRenameProjectMutation as jest.Mock;

const project: ProjectDto = {
  id: "project-1",
  name: "Project 1",
  isArchived: false,
  createdAt: "2026-01-01T00:00:00Z",
};

describe("ProjectCard", () => {
  const deleteProject = jest.fn();
  const renameProject = jest.fn();

  beforeEach(() => {
    deleteProject.mockReset().mockResolvedValue({ data: undefined });
    renameProject.mockReset().mockResolvedValue({ data: { id: project.id } });
    mockUseDeleteProjectMutation.mockReturnValue([deleteProject]);
    mockUseRenameProjectMutation.mockReturnValue([
      renameProject,
      { isError: false },
    ]);
  });

  function openProjectMenu() {
    fireEvent.click(screen.getByRole("button"));
  }

  it("deletes the project after confirmation", async () => {
    render(<ProjectCard project={project} />);

    openProjectMenu();
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: messages.ProjectsPage.projectCard.deleteAction,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: messages.ProjectsPage.projectCard.deleteModal.deleteButton,
      }),
    );

    await waitFor(() => {
      expect(deleteProject).toHaveBeenCalledWith(project.id);
      expect(
        screen.queryByRole("heading", {
          name: messages.ProjectsPage.projectCard.deleteModal.title.replace(
            "{projectName}",
            project.name,
          ),
        }),
      ).not.toBeInTheDocument();
    });
  });

  it("renames the project with the entered name", async () => {
    render(<ProjectCard project={project} />);

    openProjectMenu();
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: messages.ProjectsPage.projectCard.renameAction,
      }),
    );
    const nameInput = screen.getByRole("textbox");
    fireEvent.change(nameInput, {
      target: { value: "Renamed Project" },
    });
    fireEvent.blur(nameInput);
    const submitButton = screen.getByRole("button", {
      name: messages.Components.wrappedDialog.submitButton,
    });
    await waitFor(() => expect(submitButton).toBeEnabled());
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(renameProject).toHaveBeenCalledWith({
        id: project.id,
        newName: "Renamed Project",
      });
      expect(
        screen.queryByRole("heading", {
          name: messages.ProjectsPage.renameProjectModal.title,
        }),
      ).not.toBeInTheDocument();
    });
  });
});
