import { ResponseError } from "../gen/.kubb/client";

type ApiErrorPayload = {
  message?: unknown;
  details?: unknown;
};

function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  return typeof value === "object" && value !== null;
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (ResponseError.is(error) && isApiErrorPayload(error.data)) {
    const messages = Array.isArray(error.data.details)
      ? error.data.details.flatMap((detail: unknown) => {
          if (
            typeof detail === "object" &&
            detail !== null &&
            "message" in detail &&
            typeof detail.message === "string"
          ) {
            return [detail.message];
          }
          return [];
        })
      : [];
    if (messages.length > 0) return messages.join(" ");
    if (typeof error.data.message === "string") return error.data.message;
  }
  return error instanceof Error ? error.message : fallback;
}
