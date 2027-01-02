import type { SerializedError } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { messages } from "$src/i18n/messages";

export function getErrorMessage(
  error: string | FetchBaseQueryError | SerializedError,
): string {
  if (typeof error === "string") {
    return error;
  }
  if ("status" in error) {
    // FetchBaseQueryError: a failed request
    if (error.status === "FETCH_ERROR") return messages.Components.networkError; // The request never got a response (case: offline)
    if ("error" in error) return error.error; // PARSING_ERROR, CUSTOM_ERROR
    const data = error.data as { message?: string } | undefined; // HTTP error status
    return data?.message ?? `Request failed (${error.status})`;
  }
  // SerializedError: something thrown in your code
  return error.message ?? "Something went wrong";
}

// Formats a timestamp in the user's time zone, e.g. "August 23, 2023, 12:45AM"
export function formatDateTime(timestamp: string): string {
  const date = new Date(timestamp);
  const day = date.toLocaleDateString("en-US", { dateStyle: "long" });
  const time = date
    .toLocaleTimeString("en-US", { timeStyle: "short" })
    .replace(/\s/g, "");
  return `${day}, ${time}`;
}
