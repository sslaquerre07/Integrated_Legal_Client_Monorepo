import type { PublicUserSearchResult, UserSearchDto } from "@repo/types";
import { baseApi } from "../baseApi";

export const usersApiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchUsers: builder.query<PublicUserSearchResult[], UserSearchDto>({
      query: ({ email }) => ({
        url: "users/search",
        params: { email },
      }),
    }),
  }),
});

export const { useSearchUsersQuery } = usersApiSlice;
