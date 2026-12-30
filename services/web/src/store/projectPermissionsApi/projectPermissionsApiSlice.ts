import type { ProjectPermissionUserDto } from "@repo/types";
import { baseApi } from "../baseApi";

const permissionsUrl = (projectId: string) =>
  `projects/${encodeURIComponent(projectId)}/users`;

export const projectPermissionsApiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProjectPermissions: builder.query<
      ProjectPermissionUserDto[],
      string
    >({
      query: (projectId) => permissionsUrl(projectId),
      providesTags: (_result, _error, projectId) => [
        { type: "ProjectPermissions", id: projectId },
      ],
    }),
    grantProjectPermission: builder.mutation<
      void,
      { projectId: string; userId: string }
    >({
      query: ({ projectId, userId }) => ({
        url: `${permissionsUrl(projectId)}/${encodeURIComponent(userId)}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, { projectId }) => [
        { type: "ProjectPermissions", id: projectId },
      ],
    }),
    revokeProjectPermission: builder.mutation<
      void,
      { projectId: string; userId: string }
    >({
      query: ({ projectId, userId }) => ({
        url: `${permissionsUrl(projectId)}/${encodeURIComponent(userId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { projectId }) => [
        { type: "ProjectPermissions", id: projectId },
      ],
    }),
  }),
});

export const {
  useGetProjectPermissionsQuery,
  useGrantProjectPermissionMutation,
  useRevokeProjectPermissionMutation,
} = projectPermissionsApiSlice;
