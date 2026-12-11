import { apiErrorMessage } from "./apiErrorMessage";

type ValidationPayload = {
  message?: unknown;
  details?: unknown;
};

type ValidationResult = {
  fieldErrors: Record<string, string[]>;
  formErrors: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function formatUnassignedField(field: string): string {
  const productAttribute = /^products\.(\d+)\.attributeValues\.(\d+)$/.exec(
    field,
  );
  if (productAttribute) {
    return `Product ${productAttribute[1]}, attribute ${productAttribute[2]}`;
  }
  return field.replace(/[.[\]]+/g, " ").trim();
}

export function validationMessages(errors: readonly unknown[]): string[] {
  const messages: string[] = [];
  for (const error of errors) {
    if (typeof error === "string") {
      messages.push(error);
      continue;
    }
    if (isRecord(error) && typeof error.message === "string") {
      messages.push(error.message);
    }
  }
  return messages;
}

export function validationMessage(
  errors: readonly unknown[],
): string | undefined {
  const messages = [...new Set(validationMessages(errors))];
  return messages.length > 0 ? messages.join(" ") : undefined;
}

export function mapApiValidationError(
  error: unknown,
  resolveField: (field: string | null, message: string) => string | undefined,
  fallback: string,
): ValidationResult {
  const payloadData = isRecord(error) ? error.data : undefined;
  if (!isRecord(payloadData)) {
    return {
      fieldErrors: {},
      formErrors: [apiErrorMessage(error, fallback)],
    };
  }

  const payload = payloadData as ValidationPayload;
  const fieldErrors: Record<string, string[]> = {};
  const unassignedMessages: string[] = [];

  if (Array.isArray(payload.details)) {
    for (const detail of payload.details) {
      if (!isRecord(detail) || typeof detail.message !== "string") continue;
      const sourceField =
        typeof detail.field === "string" ? detail.field : undefined;
      const field =
        (sourceField ? resolveField(sourceField, detail.message) : undefined) ??
        resolveField(null, detail.message);

      if (field) {
        fieldErrors[field] = [...(fieldErrors[field] ?? []), detail.message];
      } else {
        unassignedMessages.push(
          sourceField
            ? `${formatUnassignedField(sourceField)}: ${detail.message}`
            : detail.message,
        );
      }
    }
  }

  const formErrors: string[] = [];
  if (
    typeof payload.message === "string" &&
    (unassignedMessages.length > 0 || Object.keys(fieldErrors).length === 0) &&
    payload.message !== "Request validation failed"
  ) {
    formErrors.push(payload.message);
  }
  for (const message of unassignedMessages) {
    if (!formErrors.includes(message)) formErrors.push(message);
  }

  if (formErrors.length === 0 && Object.keys(fieldErrors).length === 0) {
    formErrors.push(apiErrorMessage(error, fallback));
  }

  return { fieldErrors, formErrors };
}
