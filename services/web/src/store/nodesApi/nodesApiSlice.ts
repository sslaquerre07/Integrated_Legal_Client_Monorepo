import { FolderStructureDto, NodeDto, VersionDto } from "@repo/types";
import { baseApi } from "../baseApi";

const nodesUrl = (path: string) => `nodes/${path}`;

// Based on nodes module
export const nodesApiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      getFolderStructure: builder.query<
        FolderStructureDto,
        { projectId: string; depth?: number; rootId?: string }
      >({
        query: ({ projectId, depth, rootId }) => ({
          url: nodesUrl(`structure/${encodeURIComponent(projectId)}`),
          params: { depth, rootId },
        }),
        providesTags: ["Folder"],
      }),
      getFileContent: builder.query<
        string,
        { projectId: string; id: string; version?: string }
      >({
        query: ({ projectId, id, version }) => ({
          url: nodesUrl(
            `file/${encodeURIComponent(projectId)}/${encodeURIComponent(id)}`,
          ),
          params: { version },
          responseHandler: async (response: Response) => {
            // Return regular json if anything is wrong
            if (!response.ok) {
              return response.json();
            }
            // Create blob file from response
            const blob = await response.blob();
            // Return URL (pointer) to the blob object in browser memory
            return URL.createObjectURL(blob);
          },
        }),
      }),
      getFileVersions: builder.query<VersionDto[], string>({
        query: (id) => ({
          url: nodesUrl(`file-versions/${encodeURIComponent(id)}`),
        }),
      }),
      createFile: builder.mutation<
        NodeDto,
        { projectId: string; parentId?: string; file: File }
      >({
        query: ({ projectId, parentId, file }) => {
          const formData = new FormData();
          formData.append("projectId", projectId);
          if (parentId) formData.append("parentId", parentId);
          formData.append("file", file);

          return {
            url: nodesUrl("files/new-node"),
            method: "POST",
            body: formData,
          };
        },
        invalidatesTags: ["Folder"],
      }),
      createFolder: builder.mutation<
        NodeDto,
        { projectId: string; name: string; parentId?: string }
      >({
        query: ({ projectId, name, parentId }) => {
          return {
            url: nodesUrl("folders"),
            method: "POST",
            body: { name, projectId, parentId },
          };
        },
        invalidatesTags: ["Folder"],
      }),
      renameNode: builder.mutation<NodeDto, { id: string; name: string }>({
        query: ({ id, name }) => {
          return {
            url: nodesUrl(id),
            method: "PATCH",
            body: { name },
          };
        },
        invalidatesTags: ["Folder"],
      }),
      deleteNode: builder.mutation<void, string>({
        query: (id) => {
          return {
            url: nodesUrl(`files/${encodeURIComponent(id)}`),
            method: "DELETE",
          };
        },
        invalidatesTags: ["Folder"],
      }),
      getVersions: builder.query<VersionDto[], { id: string }>({
        query: ({ id }) => ({
          url: nodesUrl(`file-versions/${id}`),
        }),
      }),
    };
  },
});

export const {
  useGetFolderStructureQuery,
  useGetFileContentQuery,
  useGetFileVersionsQuery,
  useCreateFileMutation,
  useCreateFolderMutation,
  useRenameNodeMutation,
  useDeleteNodeMutation,
  useGetVersionsQuery,
} = nodesApiSlice;
