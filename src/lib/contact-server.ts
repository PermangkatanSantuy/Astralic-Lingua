import {
  CONTACT_FIELD_LIMITS,
  validateContactPayload,
  type ContactFormPayload,
  type ContactValidationErrors,
} from "@/lib/contact";

/** Generous upper bound for JSON contact body to prevent oversized payloads while allowing field-level length errors. */
export const MAX_CONTACT_BODY_BYTES = 32 * 1024;
/** Maximum accepted length for the optional honeypot field before treating the payload as malformed. */
export const MAX_HONEYPOT_LENGTH = 254;

export type SanitizedContactPayload = {
  name: string;
  organization: string;
  email: string;
  service: string;
  message: string;
  /** Preserved for BE-HARDEN honeypot checks. */
  companyWebsite: string;
};

export type ContactParseResult =
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; message: string };

export type ContactValidationResult =
  | { ok: true; data: SanitizedContactPayload }
  | { ok: false; message: string; fields: ContactValidationErrors };

const HEADER_BREAK_PATTERN = /[\r\n\u2028\u2029]+/g;
const CONTROL_CHAR_PATTERN = /[\u0000-\u001F\u007F-\u009F]/g;
const UNSAFE_SINGLE_LINE_CHAR_PATTERN =
  /[\u0000-\u0008\u000A-\u001F\u007F-\u009F\u2028\u2029]/;
const UNSAFE_EMAIL_CHAR_PATTERN = /[\u0000-\u001F\u007F-\u009F\u2028\u2029<>]/;
const MULTILINE_CONTROL_CHAR_PATTERN =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Strips CR/LF, Unicode line separators, and control characters from single-line
 * header fields (name, email, service, organization) to prevent SMTP header injection.
 */
export function sanitizeHeaderField(value: string): string {
  return value
    .replace(HEADER_BREAK_PATTERN, " ")
    .replace(CONTROL_CHAR_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes line breaks and strips non-printable control characters from
 * multi-line text while keeping paragraph newlines and tabs intact.
 */
export function sanitizeMultilineField(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2028\u2029]/g, "\n")
    .replace(MULTILINE_CONTROL_CHAR_PATTERN, "")
    .trim();
}

/** Escapes HTML special characters to prevent XSS / HTML injection in email bodies. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJsonContentType(contentTypeHeader: string | null): boolean {
  if (!contentTypeHeader) {
    return false;
  }
  const mediaType = contentTypeHeader.split(";")[0]?.trim().toLowerCase();
  return mediaType === "application/json";
}

/** Safely parses a JSON object body from an incoming HTTP request. */
export async function parseContactRequestBody(
  request: Request
): Promise<ContactParseResult> {
  if (!isJsonContentType(request.headers.get("content-type"))) {
    return {
      ok: false,
      message: "Unsupported Content-Type. Expected application/json.",
    };
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_CONTACT_BODY_BYTES) {
      return {
        ok: false,
        message: "Request payload is too large.",
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      message: "Unable to read request body.",
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_CONTACT_BODY_BYTES) {
    return {
      ok: false,
      message: "Request payload is too large.",
    };
  }

  if (!rawText.trim()) {
    return {
      ok: false,
      message: "Invalid JSON payload. Expected a JSON object.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      message: "Invalid JSON payload. Please check the request body format.",
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      message: "Invalid request payload. Expected a JSON object.",
    };
  }

  return { ok: true, body: parsed };
}

/**
 * Validates field types, sanitizes input against SMTP header injection,
 * and enforces the BE-1a validation contract from src/lib/contact.ts.
 */
export function sanitizeAndValidateContactBody(
  rawBody: Record<string, unknown>
): ContactValidationResult {
  const fieldErrors: ContactValidationErrors = {};

  const readStringField = (
    key: keyof Omit<ContactFormPayload, "companyWebsite">,
    label: string,
    required: boolean
  ): string => {
    const rawValue = rawBody[key];
    if (rawValue === undefined || (rawValue === null && !required)) {
      return "";
    }
    if (typeof rawValue !== "string") {
      fieldErrors[key] = `${label} must be a text value.`;
      return "";
    }
    return rawValue;
  };

  const rawName = readStringField("name", "Name", true);
  const rawOrganization = readStringField("organization", "Organization", false);
  const rawEmail = readStringField("email", "Email", true);
  const rawService = readStringField("service", "Service", true);
  const rawMessage = readStringField("message", "Message", true);

  let hasInvalidHoneypot = false;
  let companyWebsite = "";

  if (rawBody.companyWebsite !== undefined) {
    if (typeof rawBody.companyWebsite !== "string") {
      hasInvalidHoneypot = true;
    } else if (
      UNSAFE_SINGLE_LINE_CHAR_PATTERN.test(rawBody.companyWebsite) ||
      rawBody.companyWebsite.trim().length > MAX_HONEYPOT_LENGTH
    ) {
      hasInvalidHoneypot = true;
    } else {
      companyWebsite = sanitizeHeaderField(rawBody.companyWebsite);
    }
  }

  const singleLineChecks: Array<{
    key: "name" | "organization" | "service";
    raw: string;
    label: string;
    limit: number;
  }> = [
    { key: "name", raw: rawName, label: "Name", limit: CONTACT_FIELD_LIMITS.name },
    {
      key: "organization",
      raw: rawOrganization,
      label: "Organization",
      limit: CONTACT_FIELD_LIMITS.organization,
    },
    {
      key: "service",
      raw: rawService,
      label: "Service",
      limit: CONTACT_FIELD_LIMITS.service,
    },
  ];

  for (const field of singleLineChecks) {
    if (!field.raw || fieldErrors[field.key]) {
      continue;
    }
    if (UNSAFE_SINGLE_LINE_CHAR_PATTERN.test(field.raw)) {
      fieldErrors[field.key] = `${field.label} contains invalid control characters.`;
    } else if (field.raw.trim().length > field.limit) {
      fieldErrors[field.key] = `${field.label} must be ${field.limit} characters or fewer.`;
    }
  }

  // Reject raw emails containing CR/LF, control chars, angle brackets, or exceeding length before stripping.
  if (
    rawEmail &&
    (UNSAFE_EMAIL_CHAR_PATTERN.test(rawEmail) ||
      rawEmail.trim().length > CONTACT_FIELD_LIMITS.email)
  ) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (rawMessage && rawMessage.includes("\u0000")) {
    fieldErrors.message = "Message contains invalid control characters.";
  }

  const sanitized: SanitizedContactPayload = {
    name: sanitizeHeaderField(rawName),
    organization: sanitizeHeaderField(rawOrganization),
    email: sanitizeHeaderField(rawEmail),
    service: sanitizeHeaderField(rawService),
    message: sanitizeMultilineField(rawMessage),
    companyWebsite,
  };

  const contractErrors = validateContactPayload(sanitized);
  const mergedErrors: ContactValidationErrors = {
    ...contractErrors,
    ...fieldErrors,
  };

  if (Object.keys(mergedErrors).length > 0 || hasInvalidHoneypot) {
    return {
      ok: false,
      message:
        Object.keys(mergedErrors).length > 0
          ? "Please review the highlighted fields and try again."
          : "Invalid contact request payload.",
      fields: mergedErrors,
    };
  }

  return {
    ok: true,
    data: sanitized,
  };
}
