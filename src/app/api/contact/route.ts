import { NextResponse, type NextRequest } from "next/server";
import type { ContactApiResponse } from "@/lib/contact";
import {
  parseContactRequestBody,
  sanitizeAndValidateContactBody,
} from "@/lib/contact-server";
import { MailerConfigError, sendContactLeadEmail } from "@/lib/mailer";

export const runtime = "nodejs";

const SUCCESS_MESSAGE =
  "Thank you! Your inquiry has been sent to the Astralic Lingua team.";
const SERVER_ERROR_MESSAGE =
  "We could not send your inquiry right now. Please try again later or email us directly.";

function createContactResponse(
  body: ContactApiResponse,
  status: number
): NextResponse<ContactApiResponse> {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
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
  // BE-HARDEN extension point: IP-based rate limiting (429 RATE_LIMITED).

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

  // BE-HARDEN extension point: Honeypot check using validation.data.companyWebsite.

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
