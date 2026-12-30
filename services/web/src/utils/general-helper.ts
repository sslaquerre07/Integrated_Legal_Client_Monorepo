import type { SerializedError } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

export function getErrorMessage(
  error: string | FetchBaseQueryError | SerializedError,
): string {
  if (typeof error === "string") {
    return error;
  }
  if ("status" in error) {
    // FetchBaseQueryError: a failed request
    if ("error" in error) return error.error; // FETCH_ERROR, PARSING_ERROR, CUSTOM_ERROR
    const data = error.data as { message?: string } | undefined; // HTTP error status
    return data?.message ?? `Request failed (${error.status})`;
  }
  // SerializedError: something thrown in your code
  return error.message ?? "Something went wrong";
}

// Formats a timestamp in the user's time zone, e.g. "August 23, 2023, 12:45AM"
export function formatDateTime(timestamp: string): string {
  const date = new Date(timestamp);
  const day = date.toLocaleDateString('en-US', { dateStyle: 'long' });
  const time = date
    .toLocaleTimeString('en-US', { timeStyle: 'short' })
    .replace(/\s/g, '');
  return `${day}, ${time}`;
}
