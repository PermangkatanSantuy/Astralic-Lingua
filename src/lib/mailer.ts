import { createTransport } from "nodemailer";
import { CONTACT_CONFIG, SITE_METADATA } from "@/content/landing";
import { buildContactLeadEmail } from "@/lib/contact-email";
import {
  sanitizeHeaderField,
  type SanitizedContactPayload,
} from "@/lib/contact-server";

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string | { name: string; address: string };
  recipientEmail: string;
};

export type SendLeadEmailResult = {
  messageId: string;
};

/** Internal error indicating missing or invalid server-side SMTP environment variables. */
export class MailerConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MailerConfigError";
  }
}

const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_SMTP_HOST = "smtp.gmail.com";
const DEFAULT_SMTP_PORT = 465;

function parseSmtpPort(rawPort?: string): number {
  const trimmed = rawPort?.trim();
  if (!trimmed) {
    return DEFAULT_SMTP_PORT;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new MailerConfigError(
      "Invalid SMTP_PORT value. Expected an integer between 1 and 65535 (e.g. 465 or 587)."
    );
  }
  return parsed;
}

function parseSmtpSecure(rawSecure: string | undefined, port: number): boolean {
  const normalized = rawSecure?.trim().toLowerCase();
  if (normalized === "true") {
    return true;
  }
  if (normalized === "false") {
    return false;
  }
  // Default: implicit TLS on port 465, STARTTLS on port 587 / others.
  return port === 465;
}

/** Loads and validates Gmail/SMTP configuration lazily at request time. */
export function loadSmtpConfig(): SmtpConfig {
  const host = sanitizeHeaderField(process.env.SMTP_HOST || DEFAULT_SMTP_HOST);
  const port = parseSmtpPort(process.env.SMTP_PORT);
  const secure = parseSmtpSecure(process.env.SMTP_SECURE, port);

  const user = sanitizeHeaderField(process.env.SMTP_USER || "");
  const pass = process.env.SMTP_PASS?.trim() || "";

  const missing: string[] = [];
  if (!user) missing.push("SMTP_USER");
  if (!pass) missing.push("SMTP_PASS");
  if (missing.length > 0) {
    throw new MailerConfigError(
      `Missing required SMTP environment variable(s): ${missing.join(", ")}.`
    );
  }

  const rawRecipient =
    process.env.CONTACT_RECIPIENT_EMAIL?.trim() || CONTACT_CONFIG.recipientEmail;
  const recipientEmail = sanitizeHeaderField(rawRecipient);
  if (!recipientEmail || !SIMPLE_EMAIL_PATTERN.test(recipientEmail)) {
    throw new MailerConfigError(
      "Invalid CONTACT_RECIPIENT_EMAIL configuration."
    );
  }

  const customFrom = process.env.SMTP_FROM
    ? sanitizeHeaderField(process.env.SMTP_FROM)
    : "";

  const from = customFrom || {
    name: `${SITE_METADATA.fullBrandName} Website`,
    address: user,
  };

  return {
    host,
    port,
    secure,
    user,
    pass,
    from,
    recipientEmail,
  };
}

/**
 * Sends a single lead notification email to the Astralic Lingua inbox via Gmail SMTP.
 * Deliberately sends NO auto-reply to the submitter; sets Reply-To to the sender's email.
 */
export async function sendContactLeadEmail(
  payload: SanitizedContactPayload,
  submittedAt: Date = new Date()
): Promise<SendLeadEmailResult> {
  const config = loadSmtpConfig();
  const emailContent = buildContactLeadEmail(payload, submittedAt);

  const transporter = createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    // Enforce STARTTLS upgrade when using port 587 (or other non-implicit-TLS ports).
    requireTLS: !config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const info = await transporter.sendMail({
    from: config.from,
    to: config.recipientEmail,
    replyTo: {
      name: payload.name,
      address: payload.email,
    },
    subject: emailContent.subject,
    text: emailContent.text,
    html: emailContent.html,
  });

  return {
    messageId: info.messageId,
  };
}
