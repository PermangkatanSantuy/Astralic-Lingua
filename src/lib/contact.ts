import { CONTACT_CONFIG } from "@/content/landing";

/**
 * Signed-off POST /api/contact request contract (BE-1a).
 * Shared by both the mailto:-first primary path (BE-MAIL) and live API upside.
 */
export type ContactFormPayload = {
  name: string;
  organization: string;
  email: string;
  service: string;
  message: string;
  /** Anti-spam honeypot field (must remain empty for legitimate users). */
  companyWebsite?: string;
};

export type ContactValidationErrors = Partial<
  Record<keyof Omit<ContactFormPayload, "companyWebsite">, string>
>;

export type ContactApiErrorCode =
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR";

/**
 * Signed-off POST /api/contact response contract (BE-1a):
 * - 200 OK: { ok: true, message }
 * - 400 Bad Request: { ok: false, error: "VALIDATION_ERROR", message, fields }
 * - 429 Too Many Requests: { ok: false, error: "RATE_LIMITED", message }
 * - 500 Internal Server Error: { ok: false, error: "SERVER_ERROR", message }
 */
export type ContactApiResponse = {
  ok: boolean;
  message: string;
  error?: ContactApiErrorCode;
  fields?: ContactValidationErrors;
};

export const CONTACT_FIELD_LIMITS = {
  name: 100,
  organization: 120,
  email: 254,
  service: 100,
  message: 1000,
} as const;

const EMAIL_PATTERN =
  /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:[a-zA-Z]{2,63}|xn--[a-zA-Z0-9]{2,59})$/;

function readTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Validates contact form fields shared by client forms and server API validation. */
export function validateContactPayload(
  payload: ContactFormPayload
): ContactValidationErrors {
  const errors: ContactValidationErrors = {};
  const name = readTrimmedString(payload.name);
  const organization = readTrimmedString(payload.organization);
  const email = readTrimmedString(payload.email);
  const service = readTrimmedString(payload.service);
  const message = readTrimmedString(payload.message);

  if (!name || name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  } else if (name.length > CONTACT_FIELD_LIMITS.name) {
    errors.name = `Name must be ${CONTACT_FIELD_LIMITS.name} characters or fewer.`;
  }

  if (organization.length > CONTACT_FIELD_LIMITS.organization) {
    errors.organization = `Organization must be ${CONTACT_FIELD_LIMITS.organization} characters or fewer.`;
  }

  if (!email || !EMAIL_PATTERN.test(email) || email.length > CONTACT_FIELD_LIMITS.email) {
    errors.email = "Please enter a valid email address.";
  }

  if (!service) {
    errors.service = "Please choose a service category.";
  } else if (service.length > CONTACT_FIELD_LIMITS.service) {
    errors.service = `Service must be ${CONTACT_FIELD_LIMITS.service} characters or fewer.`;
  }

  if (!message || message.length < 10) {
    errors.message = "Please describe your needs (at least 10 characters).";
  } else if (message.length > CONTACT_FIELD_LIMITS.message) {
    errors.message = `Message must be ${CONTACT_FIELD_LIMITS.message} characters or fewer.`;
  }

  return errors;
}

export type MailtoMessageContent = {
  recipient: string;
  subject: string;
  body: string;
};

/** Formats recipient, subject, and body shared by mailto: links and copy fallback. */
export function buildMailtoContent(
  payload?: Partial<ContactFormPayload>
): MailtoMessageContent {
  const name = payload?.name?.trim() || "-";
  const organization = payload?.organization?.trim() || "-";
  const email = payload?.email?.trim() || "-";
  const service = payload?.service?.trim() || "General Inquiry";
  const message =
    payload?.message?.trim() ||
    "Hello Astralic Lingua team, we would like to discuss English talent/training needs for our institution.";

  const subject = `${CONTACT_CONFIG.defaultSubject} — ${service}`;
  const bodyLines = [
    "Hello Astralic Lingua Team,",
    "",
    `Name: ${name}`,
    `Organization / School: ${organization}`,
    `Reply Email: ${email}`,
    `Service Needed: ${service}`,
    "",
    "Details:",
    message,
  ];

  return {
    recipient: CONTACT_CONFIG.recipientEmail,
    subject,
    body: bodyLines.join("\r\n"),
  };
}

/** Builds a pre-filled mailto: URL for the primary BE-MAIL demo path (RFC 6068). */
export function buildMailtoHref(payload?: Partial<ContactFormPayload>): string {
  const { recipient, subject, body } = buildMailtoContent(payload);

  const params = new URLSearchParams({
    subject,
    body,
  });

  // URLSearchParams encodes spaces as '+'; some mail clients display '+' literally in mailto:
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${recipient}?${query}`;
}
