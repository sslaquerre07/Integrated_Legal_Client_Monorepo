import type { SignUpDto } from "@repo/types";
import { baseApi } from "../baseApi";

export type AuthUserDto = {
  id: string;
  email: string;
  isAdmin: boolean;
  isVerified: boolean;
};

export type LoginResponseDto = {
  mfaRequired: boolean;
};

export const authApiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponseDto, SignUpDto>({
      query: (credentials) => ({
        url: "auth/login",
        method: "POST",
        body: credentials,
      }),
    }),
    register: builder.mutation<AuthUserDto, SignUpDto>({
      query: (credentials) => ({
        url: "auth/register",
        method: "POST",
        body: credentials,
      }),
    }),
    verifyEmail: builder.mutation<void, { token: string }>({
      query: ({ token }) => ({
        url: "auth/verify-email",
        method: "POST",
        body: { token },
      }),
    }),
    resendVerificationEmail: builder.mutation<void, void>({
      query: () => ({
        url: "auth/resend-verification-email",
        method: "POST",
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useVerifyEmailMutation, useResendVerificationEmailMutation } = authApiSlice;
