"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  CONTACT_CONFIG,
  CONTACT_SECTION_CONTENT,
  EXPERTISE_CONTENT,
} from "@/content/landing";
import {
  buildMailtoContent,
  buildMailtoHref,
  CONTACT_FIELD_LIMITS,
  validateContactPayload,
  type ContactApiResponse,
  type ContactFormPayload,
  type ContactValidationErrors,
} from "@/lib/contact";

type SubmitStatus =
  | { state: "idle" }
  | { state: "loading" }
  | {
      state: "success";
      mode: "mailto" | "mock" | "live";
      message: string;
      mailtoHref?: string;
      draftText?: string;
    }
  | {
      state: "error";
      message: string;
      fallbackMailtoHref?: string;
      fallbackDraftText?: string;
    };

const INITIAL_PAYLOAD: ContactFormPayload = {
  name: "",
  organization: "",
  email: "",
  service: "",
  message: "",
  companyWebsite: "",
};

const SERVICE_OPTIONS = [
  ...EXPERTISE_CONTENT.categories.map((category) => category.title),
  "Other / Custom Program",
];

function triggerMailtoLink(href: string) {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/**
 * Contact Us section (#contact) implementing BE-MAIL (mailto:-first primary demo path)
 * and FE-1b scaffold, ready to switch between "mailto", "mock", and "live" (/api/contact) modes.
 */
export function ContactSection() {
  const [payload, setPayload] = useState<ContactFormPayload>(INITIAL_PAYLOAD);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });
  const [copiedTarget, setCopiedTarget] = useState<"email" | "draft" | null>(null);
  const isSubmittingRef = useRef(false);

  const quickMailtoHref = useMemo(() => buildMailtoHref(), []);
  const isLoading = status.state === "loading";

  const handleFieldChange = (
    field: keyof ContactFormPayload,
    value: string
  ) => {
    setPayload((prev) => ({ ...prev, [field]: value }));
    if (field !== "companyWebsite" && errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (
      field !== "companyWebsite" &&
      (status.state === "error" || status.state === "success")
    ) {
      setStatus({ state: "idle" });
    }
  };

  const handleCopyText = async (target: "email" | "draft", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((current) => (current === target ? null : current));
      }, 2500);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS or restricted browsers.
    }
  };

  const handleReset = () => {
    setPayload(INITIAL_PAYLOAD);
    setErrors({});
    setStatus({ state: "idle" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmittingRef.current || status.state === "loading") {
      return;
    }

    const validationErrors = validateContactPayload(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        state: "error",
        message: "Please review the highlighted fields before continuing.",
      });
      return;
    }

    setErrors({});
    const mailtoHref = buildMailtoHref(payload);
    const mailtoContent = buildMailtoContent(payload);
    const draftText = `To: ${mailtoContent.recipient}\nSubject: ${mailtoContent.subject}\n\n${mailtoContent.body}`;

    // Primary demo path (Sacrifice #1 / BE-MAIL): pre-filled mailto: link.
    if (CONTACT_CONFIG.mode === "mailto") {
      triggerMailtoLink(mailtoHref);
      setStatus({
        state: "success",
        mode: "mailto",
        message: `Your email draft to ${CONTACT_CONFIG.recipientEmail} is ready. If your email app did not open automatically, use the button or copy option below.`,
        mailtoHref,
        draftText,
      });
      return;
    }

    // Optional local UX check mode ("mock").
    if (CONTACT_CONFIG.mode === "mock") {
      isSubmittingRef.current = true;
      setStatus({ state: "loading" });
      try {
        await new Promise((resolve) => window.setTimeout(resolve, 600));
        setStatus({
          state: "success",
          mode: "mock",
          message:
            "Mock submission succeeded. Switch mode to mailto or live for real delivery.",
        });
      } finally {
        isSubmittingRef.current = false;
      }
      return;
    }

    // Upside live path ("live"): POST /api/contact with mailto: fallback on server/quota error (R-02).
    isSubmittingRef.current = true;
    setStatus({ state: "loading" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      let data: ContactApiResponse | null = null;
      try {
        data = (await response.json()) as ContactApiResponse;
      } catch {
        data = null;
      }

      if (response.ok && data?.ok) {
        setStatus({
          state: "success",
          mode: "live",
          message:
            data.message ||
            "Thank you! Your inquiry has been sent to the Astralic Lingua team.",
        });
        setPayload(INITIAL_PAYLOAD);
        return;
      }

      if (response.status === 400) {
        const serverFieldErrors =
          data?.fields && Object.keys(data.fields).length > 0
            ? data.fields
            : null;
        if (serverFieldErrors) {
          setErrors(serverFieldErrors);
          setStatus({
            state: "error",
            message:
              data?.message ||
              "Please check the highlighted fields and try again.",
          });
          return;
        }

        setStatus({
          state: "error",
          message:
            data?.message ||
            "Please review your inquiry details and try again, or send via your email app.",
          fallbackMailtoHref: mailtoHref,
          fallbackDraftText: draftText,
        });
        return;
      }

      if (response.status === 429) {
        setStatus({
          state: "error",
          message:
            data?.message ||
            "Too many requests right now. Please wait a moment or send your inquiry via email.",
          fallbackMailtoHref: mailtoHref,
          fallbackDraftText: draftText,
        });
        return;
      }

      setStatus({
        state: "error",
        message:
          data?.message ||
          "We could not deliver your inquiry right now. Please use the direct email option below.",
        fallbackMailtoHref: mailtoHref,
        fallbackDraftText: draftText,
      });
    } catch {
      setStatus({
        state: "error",
        message:
          "Network error while sending your inquiry. You can still send it directly via your email app.",
        fallbackMailtoHref: mailtoHref,
        fallbackDraftText: draftText,
      });
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return (
    <section id="contact" className="scroll-mt-20 py-14 sm:py-20">
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="rounded-3xl border border-[#e6eedc] bg-surface px-5 py-8 shadow-sm sm:px-8 sm:py-10 lg:px-14 lg:py-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Headline, Direct Mailto CTA, and Contact Info */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2.5 rounded-[40px] border border-border-subtle bg-background px-3.5 py-1.5 text-xs font-medium">
                  <span className="font-semibold text-brand-green-dark">
                    {CONTACT_SECTION_CONTENT.eyebrowLeft}
                  </span>
                  <span className="text-border-subtle" aria-hidden="true">
                    •
                  </span>
                  <span className="text-muted">
                    {CONTACT_SECTION_CONTENT.eyebrowRight}
                  </span>
                </div>

                <h2 className="mt-5 text-3xl font-light leading-tight tracking-tight text-foreground sm:text-4xl sm:leading-[1.15]">
                  <span className="block">
                    {CONTACT_SECTION_CONTENT.headlineTop}
                  </span>
                  <span className="block font-medium text-[#6B9638]">
                    {CONTACT_SECTION_CONTENT.headlineBottom}
                  </span>
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Tell us about your institution, target goals, and timeline.{" "}
                  {CONTACT_CONFIG.mode === "mailto"
                    ? "Submitting the form opens a pre-filled email draft straight to our Lingua team."
                    : "Our Lingua coordinators will review your inquiry and get back to you promptly."}
                </p>
              </div>

              {/* Direct Contact & Quick mailto: Card */}
              <div className="rounded-2xl border border-border-subtle bg-surface-tint/65 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-green-dark">
                  Direct Email Path
                </p>
                <p className="mt-1.5 break-all font-mono text-sm font-medium text-foreground">
                  {CONTACT_CONFIG.recipientEmail}
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={quickMailtoHref}
                    className="btn-cta-orange inline-flex items-center justify-center rounded-[40px] px-5 py-2.5 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C261]"
                  >
                    Open Email App Directly
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText("email", CONTACT_CONFIG.recipientEmail)
                    }
                    className="inline-flex items-center justify-center rounded-[40px] border border-border-subtle bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                  >
                    {copiedTarget === "email" ? "Email Copied" : "Copy Email"}
                  </button>
                </div>

                <dl className="mt-5 space-y-2.5 border-t border-border-subtle/80 pt-4 text-xs text-muted">
                  <div>
                    <dt className="font-semibold text-foreground">Location</dt>
                    <dd>{CONTACT_CONFIG.addressPlaceholder}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-foreground">Phone</dt>
                    <dd>{CONTACT_CONFIG.phonePlaceholder}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Right Column: Pre-filled Mailto / Live-Ready Inquiry Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={isLoading}
                className="rounded-2xl border border-border-subtle bg-background/70 p-5 sm:p-7"
              >
                {/* Anti-spam honeypot field (non-negotiable for live upside) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
                >
                  <label htmlFor="contact-company-website">
                    Company Website
                  </label>
                  <input
                    id="contact-company-website"
                    name="companyWebsite"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    disabled={isLoading}
                    value={payload.companyWebsite ?? ""}
                    onChange={(e) =>
                      handleFieldChange("companyWebsite", e.target.value)
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Name */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Your Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={CONTACT_FIELD_LIMITS.name}
                      placeholder="e.g. Budi Santoso"
                      value={payload.name}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "contact-name-error" : undefined
                      }
                      onChange={(e) =>
                        handleFieldChange("name", e.target.value)
                      }
                      className={`mt-1.5 w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-65 ${
                        errors.name
                          ? "border-red-500 focus:border-red-600 focus:ring-red-500/20"
                          : "border-border-subtle focus:border-brand-green focus:ring-brand-green/20"
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1 text-xs text-red-600"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Organization */}
                  <div>
                    <label
                      htmlFor="contact-organization"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Organization / School{" "}
                      <span className="font-normal text-muted">(Optional)</span>
                    </label>
                    <input
                      id="contact-organization"
                      name="organization"
                      type="text"
                      autoComplete="organization"
                      maxLength={CONTACT_FIELD_LIMITS.organization}
                      placeholder="e.g. SMA Negeri 1 Purwokerto"
                      value={payload.organization}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.organization)}
                      aria-describedby={
                        errors.organization
                          ? "contact-organization-error"
                          : undefined
                      }
                      onChange={(e) =>
                        handleFieldChange("organization", e.target.value)
                      }
                      className={`mt-1.5 w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-65 ${
                        errors.organization
                          ? "border-red-500 focus:border-red-600 focus:ring-red-500/20"
                          : "border-border-subtle focus:border-brand-green focus:ring-brand-green/20"
                      }`}
                    />
                    {errors.organization && (
                      <p
                        id="contact-organization-error"
                        role="alert"
                        className="mt-1 text-xs text-red-600"
                      >
                        {errors.organization}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {/* Email */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Email Address <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      maxLength={CONTACT_FIELD_LIMITS.email}
                      placeholder="you@institution.edu"
                      value={payload.email}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      className={`mt-1.5 w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-65 ${
                        errors.email
                          ? "border-red-500 focus:border-red-600 focus:ring-red-500/20"
                          : "border-border-subtle focus:border-brand-green focus:ring-brand-green/20"
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1 text-xs text-red-600"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Service Category */}
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Service Needed <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="contact-service"
                      name="service"
                      required
                      value={payload.service}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.service)}
                      aria-describedby={
                        errors.service ? "contact-service-error" : undefined
                      }
                      onChange={(e) =>
                        handleFieldChange("service", e.target.value)
                      }
                      className={`mt-1.5 w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-foreground transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-65 ${
                        errors.service
                          ? "border-red-500 focus:border-red-600 focus:ring-red-500/20"
                          : "border-border-subtle focus:border-brand-green focus:ring-brand-green/20"
                      }`}
                    >
                      <option value="">Select a category...</option>
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.service && (
                      <p
                        id="contact-service-error"
                        role="alert"
                        className="mt-1 text-xs text-red-600"
                      >
                        {errors.service}
                      </p>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Inquiry Details <span className="text-red-600">*</span>
                    </label>
                    <span className="text-[11px] text-muted">
                      {payload.message.length}/{CONTACT_FIELD_LIMITS.message}
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    maxLength={CONTACT_FIELD_LIMITS.message}
                    placeholder="Share your goals, participant count, preferred schedule, or event details..."
                    value={payload.message}
                    disabled={isLoading}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : undefined
                    }
                    onChange={(e) =>
                      handleFieldChange("message", e.target.value)
                    }
                    className={`mt-1.5 w-full resize-y rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-65 ${
                      errors.message
                        ? "border-red-500 focus:border-red-600 focus:ring-red-500/20"
                        : "border-border-subtle focus:border-brand-green focus:ring-brand-green/20"
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1 text-xs text-red-600"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Status Banners (Error / Success) */}
                {status.state === "error" && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                  >
                    <p className="font-medium">{status.message}</p>
                    {(status.fallbackMailtoHref || status.fallbackDraftText) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {status.fallbackMailtoHref && (
                          <a
                            href={status.fallbackMailtoHref}
                            className="inline-flex items-center rounded-full bg-red-700 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                          >
                            Send via Email App Instead
                          </a>
                        )}
                        {status.fallbackDraftText && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText("draft", status.fallbackDraftText!)
                            }
                            className="inline-flex items-center rounded-full border border-red-300 bg-white px-4 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-100/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                          >
                            {copiedTarget === "draft"
                              ? "Draft Copied"
                              : "Copy Pre-filled Draft"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {status.state === "success" && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-4 rounded-xl border border-brand-green/40 bg-surface-tint px-4 py-3.5 text-xs text-foreground"
                  >
                    <p className="font-semibold text-brand-green-dark">
                      {status.mode === "mailto"
                        ? "Pre-filled Email Draft Ready"
                        : "Inquiry Sent"}
                    </p>
                    <p className="mt-1 leading-relaxed text-muted">
                      {status.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {status.mailtoHref && (
                        <a
                          href={status.mailtoHref}
                          className="inline-flex items-center rounded-full bg-brand-green-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green-dark"
                        >
                          Open Email App Again
                        </a>
                      )}
                      {status.draftText && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText("draft", status.draftText!)
                          }
                          className="inline-flex items-center rounded-full border border-border-subtle bg-surface px-4 py-1.5 text-xs font-semibold text-foreground transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                        >
                          {copiedTarget === "draft"
                            ? "Draft Copied"
                            : "Copy Pre-filled Draft"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {status.mode === "live"
                          ? "Send Another Inquiry"
                          : "Reset Form"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Submit Action & Privacy Note */}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-cta-blue inline-flex w-full items-center justify-center rounded-[40px] px-7 py-3 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155DFC]"
                  >
                    {isLoading
                      ? "Sending Inquiry..."
                      : CONTACT_CONFIG.mode === "mailto"
                        ? "Send Inquiry via Email"
                        : CONTACT_SECTION_CONTENT.ctaLabel}
                  </button>

                  <p className="text-[11px] leading-relaxed text-muted sm:max-w-xs sm:text-right">
                    Your details are used solely to respond to your Astralic
                    Lingua service inquiry.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
