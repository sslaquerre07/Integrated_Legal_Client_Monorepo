import { render, screen } from "@testing-library/react";
import Home from "./page";

jest.mock("$src/store/projectsApi/projectsApiSlice", () => ({
  useGetAllProjectsQuery: () => ({
    data: [{ id: "project-1", name: "Project 1" }],
    isLoading: false,
    isError: false,
  }),
}));

describe("ProjectsPage", () => {
  it("renders a link to the project folder page", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: "Project 1" })).toHaveAttribute(
      "href",
      "/project/project-1/folder",
    );
  });
});