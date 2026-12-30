import { createApi } from "@reduxjs/toolkit/query/react";
import { fetchBaseQuery } from "@reduxjs/toolkit/query";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/proxy/",
    credentials: "include",
  }),
  tagTypes: ["Folder", "Project", "Comment", "ProjectPermissions"],
  endpoints: () => ({}),
});
