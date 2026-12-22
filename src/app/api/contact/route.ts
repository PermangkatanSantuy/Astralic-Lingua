import { NextResponse, type NextRequest } from "next/server";
import type { ContactApiResponse } from "@/lib/contact";
import {
  parseContactRequestBody,
  sanitizeAndValidateContactBody,
} from "@/lib/contact-server";
import { MailerConfigError, sendContactLeadEmail } from "@/lib/mailer";
import {
  checkRateLimit,
  CONTACT_RATE_LIMIT_MAX_REQUESTS,
  CONTACT_RATE_LIMIT_WINDOW_MS,
  getClientIp,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const SUCCESS_MESSAGE =
  "Thank you! Your inquiry has been sent to the Astralic Lingua team.";
const RATE_LIMIT_MESSAGE =
  "Too many contact requests. Please wait a moment before trying again, or email us directly.";
const SERVER_ERROR_MESSAGE =
  "We could not send your inquiry right now. Please try again later or email us directly.";

function createContactResponse(
  body: ContactApiResponse,
  status: number,
  extraHeaders?: HeadersInit
): NextResponse<ContactApiResponse> {
  const headers = new Headers(extraHeaders);
  headers.set("Cache-Control", "no-store");

  return NextResponse.json(body, {
    status,
    headers,
  });
}

function logServerContactError(error: unknown): void {
  if (error instanceof MailerConfigError) {
    console.error("[api/contact] Mailer configuration error:", error.message);
    return;
  }

  if (error instanceof Error) {
    const smtpDetails = error as Error & {
      code?: unknown;
      command?: unknown;
      responseCode?: unknown;
    };

    console.error("[api/contact] Failed to deliver contact inquiry email:", {
      name: error.name,
      message: error.message,
      code: smtpDetails.code,
      command: smtpDetails.command,
      responseCode: smtpDetails.responseCode,
    });
    return;
  }

  console.error("[api/contact] Unexpected non-Error failure while sending email.");
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ContactApiResponse>> {
  // Per-instance in-memory rate limiter (R-03 / R-12); shared store (Redis/KV) is post-demo backlog.
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`contact:${clientIp}`, {
    maxRequests: CONTACT_RATE_LIMIT_MAX_REQUESTS,
    windowMs: CONTACT_RATE_LIMIT_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    console.warn("[api/contact] Rate limit exceeded");
    return createContactResponse(
      {
        ok: false,
        error: "RATE_LIMITED",
        message: RATE_LIMIT_MESSAGE,
      },
      429,
      {
        "Retry-After": String(rateLimit.retryAfterSeconds),
      }
    );
  }

  const parsedBody = await parseContactRequestBody(request);
  if (!parsedBody.ok) {
    return createContactResponse(
      {
        ok: false,
        error: "VALIDATION_ERROR",
        message: parsedBody.message,
        fields: {},
      },
      400
    );
  }

  const validation = sanitizeAndValidateContactBody(parsedBody.body);
  if (!validation.ok) {
    return createContactResponse(
      {
        ok: false,
        error: "VALIDATION_ERROR",
        message: validation.message,
        fields: validation.fields,
      },
      400
    );
  }

  // Silent-drop bot submissions without sending SMTP email.
  if (validation.data.companyWebsite.length > 0) {
    console.warn("[api/contact] Honeypot triggered");
    return createContactResponse(
      {
        ok: true,
        message: SUCCESS_MESSAGE,
      },
      200
    );
  }

  try {
    await sendContactLeadEmail(validation.data);

    return createContactResponse(
      {
        ok: true,
        message: SUCCESS_MESSAGE,
      },
      200
    );
  } catch (error) {
    logServerContactError(error);

    return createContactResponse(
      {
        ok: false,
        error: "SERVER_ERROR",
        message: SERVER_ERROR_MESSAGE,
      },
      500
    );
  }
}
