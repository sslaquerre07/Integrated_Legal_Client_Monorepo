import { createApi } from "@reduxjs/toolkit/query/react";
import { fetchBaseQuery } from "@reduxjs/toolkit/query";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: "/api/proxy/",
  credentials: "include",
});

// Paths where 401 means invalid credentials, not an expired session
// Just "/" for now
const LOGIN_PATHS = new Set(["/"]);

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);

    if (
      result.error?.status === 401 &&
      typeof window !== "undefined" &&
      !LOGIN_PATHS.has(window.location.pathname)
    ) {
      api.dispatch(baseApi.util.resetApiState());
      window.location.replace("/");
      return new Promise<never>(() => {});
    }

    return result;
  },
  tagTypes: ["Folder", "Project", "Comment", "ProjectPermissions"],
  endpoints: () => ({}),
});
