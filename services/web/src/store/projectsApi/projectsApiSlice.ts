import { ProjectDto } from "@repo/types";
import { baseApi } from "../baseApi";

const projectsUrl = (path = "") => `projects${path}`;

export const projectsApiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllProjects: builder.query<ProjectDto[], void>({
      query: () => projectsUrl(),
      providesTags: ["Project"],
    }),
    getProjectById: builder.query<ProjectDto, string>({
      query: (id) => projectsUrl(`/${encodeURIComponent(id)}`),
    }),
    createProject: builder.mutation<ProjectDto, { name: string }>({
      query: ({ name }) => ({
        url: projectsUrl(),
        method: "POST",
        body: { name },
      }),
      invalidatesTags: ["Project"],
    }),
    renameProject: builder.mutation<
      ProjectDto,
      { id: string; newName: string }
    >({
      query: ({ id, newName }) => ({
        url: projectsUrl(`/${encodeURIComponent(id)}/rename`),
        method: "PATCH",
        body: { newName },
      }),
      invalidatesTags: ["Project"],
    }),
    archiveProject: builder.mutation<
      ProjectDto,
      { id: string; isArchived: boolean }
    >({
      query: ({ id, isArchived }) => ({
        url: projectsUrl(`/${encodeURIComponent(id)}/archive`),
        method: "PATCH",
        body: { isArchived },
      }),
    }),
    deleteProject: builder.mutation<void, string>({
      query: (id) => ({
        url: projectsUrl(`/${encodeURIComponent(id)}`),
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),
  }),
});

export const {
  useGetAllProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useRenameProjectMutation,
  useArchiveProjectMutation,
  useDeleteProjectMutation,
} = projectsApiSlice;
