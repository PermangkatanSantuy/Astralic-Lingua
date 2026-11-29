import { CONTACT_CONFIG } from "@/content/landing";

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

export type ContactApiResponse = {
  ok: boolean;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validates contact form fields on the client before mailto/API submission. */
export function validateContactPayload(
  payload: ContactFormPayload
): ContactValidationErrors {
  const errors: ContactValidationErrors = {};

  if (!payload.name.trim() || payload.name.trim().length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }

  if (!payload.email.trim() || !EMAIL_PATTERN.test(payload.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!payload.service.trim()) {
    errors.service = "Please choose a service category.";
  }

  if (!payload.message.trim() || payload.message.trim().length < 10) {
    errors.message = "Please describe your needs (at least 10 characters).";
  }

  return errors;
}

/** Builds a pre-filled mailto: URL for the primary BE-MAIL demo path. */
export function buildMailtoHref(payload?: Partial<ContactFormPayload>): string {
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

  const params = new URLSearchParams({
    subject,
    body: bodyLines.join("\n"),
  });

  // URLSearchParams encodes spaces as '+'; some mail clients display '+' literally in mailto:
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${CONTACT_CONFIG.recipientEmail}?${query}`;
}
