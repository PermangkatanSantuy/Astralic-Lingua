"use client";

import { useMemo, useState, type FormEvent } from "react";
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
    if (status.state === "error") {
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
      setStatus({ state: "loading" });
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      setStatus({
        state: "success",
        mode: "mock",
        message:
          "Mock submission succeeded. Switch mode to mailto or live for real delivery.",
      });
      return;
    }

    // Upside live path ("live"): POST /api/contact with mailto: fallback on server/quota error (R-02).
    setStatus({ state: "loading" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

      if (response.status === 400 && data?.fields) {
        setErrors(data.fields);
        setStatus({
          state: "error",
          message:
            data.message ||
            "Please check the highlighted fields and try again.",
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
        });
        return;
      }

      setStatus({
        state: "error",
        message:
          data?.message ||
          "We could not deliver your inquiry right now. Please use the direct email option below.",
        fallbackMailtoHref: mailtoHref,
      });
    } catch {
      setStatus({
        state: "error",
        message:
          "Network error while sending your inquiry. You can still send it directly via your email app.",
        fallbackMailtoHref: mailtoHref,
      });
    }
  };

  return (
    <section id="contact" className="scroll-mt-16 bg-background py-10 sm:py-16">
      <div className="mx-auto max-w-[1376px] px-5 sm:px-8">
        <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Headline, Direct Mailto CTA, and Contact Info */}
            <div className="flex min-w-0 flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2.5 rounded-full border border-border-subtle bg-section-alt px-3.5 py-1.5 text-xs font-medium">
                  <span className="font-semibold text-primary">
                    {CONTACT_SECTION_CONTENT.eyebrowLeft}
                  </span>
                  <span className="text-border-subtle" aria-hidden="true">
                    •
                  </span>
                  <span className="text-muted">
                    {CONTACT_SECTION_CONTENT.eyebrowRight}
                  </span>
                </div>

                <h2 className="mt-5 text-3xl font-medium leading-[1.2] tracking-tight text-foreground sm:text-4xl lg:text-[42px]">
                  <span className="block">
                    {CONTACT_SECTION_CONTENT.headlineTop}
                  </span>
                  <span className="block font-bold text-accent">
                    {CONTACT_SECTION_CONTENT.headlineBottom}
                  </span>
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-body">
                  Tell us about your institution, target goals, and timeline.{" "}
                  {CONTACT_CONFIG.mode === "mailto"
                    ? "Submitting the form opens a pre-filled email draft straight to our Lingua team."
                    : "Our Lingua coordinators will review your inquiry and get back to you promptly."}
                </p>
              </div>

              {/* Direct Contact & Quick mailto: Card */}
              <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary-pressed">
                  Direct Email Path
                </p>
                <p className="mt-1.5 break-all font-mono text-sm font-medium text-foreground">
                  {CONTACT_CONFIG.recipientEmail}
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={quickMailtoHref}
                    className="btn-cta-blue inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-bold shadow-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    Open Email App Directly
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText("email", CONTACT_CONFIG.recipientEmail)
                    }
                    className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-surface px-4 py-2.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-section-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    {copiedTarget === "email" ? "Email Copied" : "Copy Email"}
                  </button>
                </div>

                <dl className="mt-5 space-y-2.5 border-t border-border-subtle pt-4 text-xs text-body">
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
            <div className="min-w-0 lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-border-subtle bg-section-alt p-5 sm:p-7"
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
                      className="block text-sm font-medium text-foreground"
                    >
                      Your Name <span className="text-error-text">*</span>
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
                      className={`mt-2 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted transition focus:outline-none focus:ring-2 ${
                        errors.name
                          ? "border-error-border focus:border-error-border focus:ring-error-border/20"
                          : "border-border-subtle hover:border-border-hover focus:border-focus-ring focus:ring-focus-ring/25"
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-error-text"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Organization */}
                  <div>
                    <label
                      htmlFor="contact-organization"
                      className="block text-sm font-medium text-foreground"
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
                      className={`mt-2 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted transition focus:outline-none focus:ring-2 ${
                        errors.organization
                          ? "border-error-border focus:border-error-border focus:ring-error-border/20"
                          : "border-border-subtle hover:border-border-hover focus:border-focus-ring focus:ring-focus-ring/25"
                      }`}
                    />
                    {errors.organization && (
                      <p
                        id="contact-organization-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-error-text"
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
                      className="block text-sm font-medium text-foreground"
                    >
                      Email Address <span className="text-error-text">*</span>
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
                      className={`mt-2 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted transition focus:outline-none focus:ring-2 ${
                        errors.email
                          ? "border-error-border focus:border-error-border focus:ring-error-border/20"
                          : "border-border-subtle hover:border-border-hover focus:border-focus-ring focus:ring-focus-ring/25"
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-error-text"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Service Category */}
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-sm font-medium text-foreground"
                    >
                      Service Needed <span className="text-error-text">*</span>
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
                      className={`mt-2 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground transition focus:outline-none focus:ring-2 ${
                        errors.service
                          ? "border-error-border focus:border-error-border focus:ring-error-border/20"
                          : "border-border-subtle hover:border-border-hover focus:border-focus-ring focus:ring-focus-ring/25"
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
                        className="mt-1.5 text-xs font-medium text-error-text"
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
                      className="block text-sm font-medium text-foreground"
                    >
                      Inquiry Details <span className="text-error-text">*</span>
                    </label>
                    <span className="text-xs text-muted">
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
                    className={`mt-2 w-full resize-y rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted transition focus:outline-none focus:ring-2 ${
                      errors.message
                        ? "border-error-border focus:border-error-border focus:ring-error-border/20"
                        : "border-border-subtle hover:border-border-hover focus:border-focus-ring focus:ring-focus-ring/25"
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-error-text"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Status Banners (Error / Success) */}
                {status.state === "error" && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-error-border bg-error-tint px-4 py-3 text-xs text-error-text"
                  >
                    <p className="font-semibold">{status.message}</p>
                    {status.fallbackMailtoHref && (
                      <div className="mt-2.5">
                        <a
                          href={status.fallbackMailtoHref}
                          className="inline-flex items-center rounded-full bg-error-border px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-error-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          Send via Email App Instead
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {status.state === "success" && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-4 rounded-xl border border-success-border bg-success-tint px-4 py-3.5 text-xs text-success-text"
                  >
                    <p className="font-semibold">
                      {status.mode === "mailto"
                        ? "Pre-filled Email Draft Ready"
                        : "Your message has been sent."}
                    </p>
                    <p className="mt-1 leading-relaxed">
                      {status.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {status.mailtoHref && (
                        <a
                          href={status.mailtoHref}
                          className="btn-cta-blue inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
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
                          className="inline-flex items-center rounded-full border border-border-subtle bg-surface px-4 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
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
                        Reset Form
                      </button>
                    </div>
                  </div>
                )}

                {/* Submit Action & Privacy Note */}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-cta-blue inline-flex w-full items-center justify-center rounded-full px-7 py-3 text-sm font-bold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    {isLoading
                      ? "Sending Inquiry..."
                      : CONTACT_CONFIG.mode === "mailto"
                        ? "Send Inquiry via Email"
                        : CONTACT_SECTION_CONTENT.ctaLabel}
                  </button>

                  <p className="text-xs leading-relaxed text-muted sm:max-w-xs sm:text-right">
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
