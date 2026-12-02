import { CONTACT_CONFIG, SITE_METADATA } from "@/content/landing";
import {
  escapeHtml,
  sanitizeHeaderField,
  type SanitizedContactPayload,
} from "@/lib/contact-server";

export type ContactEmailContent = {
  subject: string;
  text: string;
  html: string;
};

/** Formats the submission timestamp in WIB (Asia/Jakarta) alongside ISO-8601 UTC. */
export function formatSubmittedTimestamp(date: Date): string {
  const wibFormatter = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  });

  return `${wibFormatter.format(date)} WIB (${date.toISOString()})`;
}

/**
 * Builds both the HTML and plain-text lead notification email sent to the
 * Astralic Lingua inbox. All dynamic user inputs are strictly HTML-escaped.
 */
export function buildContactLeadEmail(
  payload: SanitizedContactPayload,
  submittedAt: Date = new Date()
): ContactEmailContent {
  const timestamp = formatSubmittedTimestamp(submittedAt);
  const organizationDisplay = payload.organization || "-";

  const subject = sanitizeHeaderField(
    `${CONTACT_CONFIG.defaultSubject} — ${payload.service} (${payload.name})`
  );

  const textLines = [
    `${SITE_METADATA.fullBrandName} — New Service Inquiry`,
    "============================================================",
    "",
    `Name                  : ${payload.name}`,
    `Organization / School : ${organizationDisplay}`,
    `Reply Email           : ${payload.email}`,
    `Service Needed        : ${payload.service}`,
    `Submitted At          : ${timestamp}`,
    "",
    "Message Details:",
    "------------------------------------------------------------",
    payload.message,
    "------------------------------------------------------------",
    "",
    `${SITE_METADATA.fullBrandName} Official Contacts:`,
    `Instagram : ${CONTACT_CONFIG.instagramHandle} (${CONTACT_CONFIG.instagramUrl})`,
    `Phone     : ${CONTACT_CONFIG.phonePlaceholder}`,
    "",
    "Reply directly to this email to respond to the sender.",
  ];

  const escapedName = escapeHtml(payload.name);
  const escapedOrganization = escapeHtml(organizationDisplay);
  const escapedEmail = escapeHtml(payload.email);
  const escapedService = escapeHtml(payload.service);
  const escapedTimestamp = escapeHtml(timestamp);
  const escapedMessageHtml = escapeHtml(payload.message).replace(/\n/g, "<br />");
  const escapedBrandName = escapeHtml(SITE_METADATA.fullBrandName);
  const escapedPhone = escapeHtml(CONTACT_CONFIG.phonePlaceholder);
  const escapedInstagramHandle = escapeHtml(CONTACT_CONFIG.instagramHandle);
  const escapedInstagramUrl = escapeHtml(CONTACT_CONFIG.instagramUrl);
  const directMailtoHref = `mailto:${payload.email}`;
  const replyMailtoHref = `mailto:${payload.email}?subject=${encodeURIComponent(
    `Re: ${subject}`
  )}`;

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f6f7f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1a1f16;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f6f7f4;padding:28px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e3e7de;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background-color:#5e872d;padding:22px 28px;color:#ffffff;">
                <p style="margin:0 0 4px 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#d5e7bd;font-weight:600;">
                  ${escapedBrandName}
                </p>
                <h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:700;color:#ffffff;">
                  New Service Inquiry
                </h1>
              </td>
            </tr>

            <tr>
              <td style="padding:24px 28px 8px 28px;">
                <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:#5a6354;">
                  A new contact form submission was received from the ${escapedBrandName} landing page.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;width:100%;border:1px solid #e3e7de;border-radius:12px;overflow:hidden;">
                  <tr>
                    <td style="width:170px;padding:11px 14px;background-color:#f6f7f4;border-bottom:1px solid #e3e7de;font-size:13px;font-weight:600;color:#5a6354;vertical-align:top;">
                      Name
                    </td>
                    <td style="padding:11px 14px;border-bottom:1px solid #e3e7de;font-size:14px;font-weight:600;color:#1a1f16;vertical-align:top;">
                      ${escapedName}
                    </td>
                  </tr>
                  <tr>
                    <td style="width:170px;padding:11px 14px;background-color:#f6f7f4;border-bottom:1px solid #e3e7de;font-size:13px;font-weight:600;color:#5a6354;vertical-align:top;">
                      Organization / School
                    </td>
                    <td style="padding:11px 14px;border-bottom:1px solid #e3e7de;font-size:14px;color:#1a1f16;vertical-align:top;">
                      ${escapedOrganization}
                    </td>
                  </tr>
                  <tr>
                    <td style="width:170px;padding:11px 14px;background-color:#f6f7f4;border-bottom:1px solid #e3e7de;font-size:13px;font-weight:600;color:#5a6354;vertical-align:top;">
                      Reply Email
                    </td>
                    <td style="padding:11px 14px;border-bottom:1px solid #e3e7de;font-size:14px;color:#1a1f16;vertical-align:top;">
                      <a href="${escapeHtml(directMailtoHref)}" style="color:#1e73f0;text-decoration:none;font-weight:600;">${escapedEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="width:170px;padding:11px 14px;background-color:#f6f7f4;border-bottom:1px solid #e3e7de;font-size:13px;font-weight:600;color:#5a6354;vertical-align:top;">
                      Service Needed
                    </td>
                    <td style="padding:11px 14px;border-bottom:1px solid #e3e7de;font-size:14px;color:#1a1f16;vertical-align:top;">
                      <span style="display:inline-block;padding:3px 10px;border-radius:999px;background-color:#eff5e7;border:1px solid #d5e7bd;color:#5e872d;font-size:13px;font-weight:600;">
                        ${escapedService}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style="width:170px;padding:11px 14px;background-color:#f6f7f4;font-size:13px;font-weight:600;color:#5a6354;vertical-align:top;">
                      Submitted At
                    </td>
                    <td style="padding:11px 14px;font-size:13px;color:#5a6354;vertical-align:top;">
                      ${escapedTimestamp}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding:16px 28px 20px 28px;">
                <p style="margin:0 0 8px 0;font-size:13px;font-weight:700;color:#1a1f16;text-transform:uppercase;letter-spacing:0.04em;">
                  Message Details
                </p>
                <div style="background-color:#eff5e7;border:1px solid #d5e7bd;border-radius:12px;padding:16px;font-size:14px;line-height:1.65;color:#1a1f16;word-break:break-word;">
                  ${escapedMessageHtml}
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:0 28px 26px 28px;">
                <a href="${escapeHtml(replyMailtoHref)}" style="display:inline-block;background-color:#75a33c;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 18px;border-radius:10px;">
                  Reply to ${escapedName}
                </a>
              </td>
            </tr>

            <tr>
              <td style="padding:18px 28px;background-color:#f6f7f4;border-top:1px solid #e3e7de;font-size:12px;line-height:1.6;color:#5a6354;">
                <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;color:#1a1f16;text-transform:uppercase;letter-spacing:0.04em;">
                  ${escapedBrandName} Official Contacts
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;margin:0 0 12px 0;">
                  <tr>
                    <td style="width:92px;padding:2px 0;font-size:12px;font-weight:600;color:#5a6354;vertical-align:top;">
                      Instagram
                    </td>
                    <td style="padding:2px 0;font-size:12px;color:#1a1f16;vertical-align:top;">
                      <a href="${escapedInstagramUrl}" target="_blank" rel="noopener noreferrer" style="color:#5e872d;text-decoration:underline;font-weight:600;">${escapedInstagramHandle}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="width:92px;padding:2px 0;font-size:12px;font-weight:600;color:#5a6354;vertical-align:top;">
                      Phone
                    </td>
                    <td style="padding:2px 0;font-size:12px;color:#1a1f16;vertical-align:top;">
                      ${escapedPhone}
                    </td>
                  </tr>
                </table>
                <p style="margin:0;padding-top:10px;border-top:1px solid #e3e7de;font-size:12px;line-height:1.5;color:#5a6354;">
                  This notification was sent automatically by the ${escapedBrandName} website. Reply directly to this message to reach ${escapedEmail}.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    subject,
    text: textLines.join("\n"),
    html,
  };
}
