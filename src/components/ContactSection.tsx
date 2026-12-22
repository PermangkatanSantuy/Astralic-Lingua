"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent, useMemo } from "react";
import { CONTACT_CONFIG, EXPERTISE_CONTENT } from "@/content/landing";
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
 * Contact Us section (#contact) sliced from Figma node 892:2389:
 * centered Contact Us pill, Request Your Free Consultation heading,
 * left ambient illustration card, and right mailto:-first / live-ready form.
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

    const effectivePayload: ContactFormPayload = {
      ...payload,
      service: payload.service || "Not sure yet",
      message:
        payload.message.trim() ||
        "Requesting a free online English mentoring consultation.",
    };

    const validationErrors = validateContactPayload(effectivePayload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        state: "error",
        message: "Please review the highlighted fields before continuing.",
      });
      return;
    }

    setErrors({});
    const mailtoHref = buildMailtoHref(effectivePayload);
    const mailtoContent = buildMailtoContent(effectivePayload);
    const draftText = `To: ${mailtoContent.recipient}\nSubject: ${mailtoContent.subject}\n\n${mailtoContent.body}`;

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
        body: JSON.stringify(effectivePayload),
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
            "Thank you! Your consultation request has been sent.",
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
    <section
      id="contact"
      className="scroll-mt-16 bg-background px-5 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto flex max-w-[1376px] flex-col items-center gap-8">
        {/* Centered Contact Us Pill */}
        <div className="inline-flex items-center rounded-[40px] border border-[#fffaed] bg-surface px-[21px] py-[13px] drop-shadow-[0px_2px_1.25px_rgba(250,175,0,0.08)]">
          <span className="bg-gradient-to-b from-accent to-accent-strong bg-clip-text text-base font-bold text-transparent">
            Contact Us
          </span>
        </div>

        {/* Heading & Subtitle */}
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="font-sans text-[32px] font-medium leading-[1.2] text-accent sm:text-[42px] lg:text-[48px] lg:leading-[57.6px]">
            Request Your Free Consultation
          </h2>
          <p className="font-sans text-sm leading-6 text-body sm:text-base">
            Tell us your level and goal. We&apos;ll reply within 24 hours.
          </p>
        </div>

        {/* 2-Column Image + Form */}
        <div className="grid w-full items-stretch gap-8 lg:grid-cols-12">
          {/* Left Ambient Illustration Card */}
          <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-[16px] border border-white bg-surface shadow-[var(--shadow-card)] sm:min-h-[420px] lg:col-span-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(58% 58% at 88% 12%, rgba(81, 162, 255, 0.26) 0%, transparent 72%), radial-gradient(62% 58% at 14% 88%, rgba(142, 197, 255, 0.28) 0%, transparent 72%)",
              }}
            />
            <div className="relative flex h-[280px] w-[320px] items-center justify-center sm:h-[360px] sm:w-[440px]">
              <Image
                src="/contact/envelope.png"
                alt=""
                width={320}
                height={320}
                className="absolute bottom-2 right-0 w-[190px] rotate-[16.65deg] object-contain sm:w-[260px]"
              />
              <Image
                src="/contact/speech-bubble.png"
                alt=""
                width={320}
                height={320}
                className="relative z-10 -translate-x-10 -translate-y-10 w-[190px] -rotate-[11.65deg] object-contain sm:-translate-x-14 sm:-translate-y-14 sm:w-[260px]"
              />
            </div>
          </div>

          {/* Right Form */}
          <div className="flex items-center lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex w-full flex-col gap-6 py-2 lg:px-6"
            >
              {/* Anti-spam honeypot (non-autofillable DOM attributes, mapped to companyWebsite) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
              >
                <label htmlFor="contact-ref-code">Leave this field empty</label>
                <input
                  id="contact-ref-code"
                  name="contactRefCode"
                  type="text"
                  tabIndex={-1}
                  autoComplete="new-password"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  disabled={isLoading}
                  value={payload.companyWebsite ?? ""}
                  onChange={(e) =>
                    handleFieldChange("companyWebsite", e.target.value)
                  }
                />
              </div>

              <div className="flex flex-col gap-4">
                {/* Your Name */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-name"
                    className="text-sm font-medium text-body"
                  >
                    Your Name <span className="text-[#e7000b]">*</span>
                  </label>
                  <div
                    className={`flex items-center gap-2.5 rounded-[8px] border bg-surface px-4 py-3 transition focus-within:ring-2 ${
                      errors.name
                        ? "border-error-border focus-within:ring-error-border/20"
                        : "border-border-input focus-within:border-focus-ring focus-within:ring-focus-ring/25"
                    }`}
                  >
                    <Image
                      src="/contact/icon-user.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={CONTACT_FIELD_LIMITS.name}
                      placeholder='e.g. "John Doe"'
                      value={payload.name}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.name)}
                      onChange={(e) =>
                        handleFieldChange("name", e.target.value)
                      }
                      className="w-full bg-transparent text-sm font-medium text-foreground placeholder:text-muted focus:outline-none"
                    />
                  </div>
                  {errors.name && (
                    <p role="alert" className="text-xs font-medium text-error-text">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Your Email */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-email"
                    className="text-sm font-medium text-body"
                  >
                    Your Email <span className="text-[#e7000b]">*</span>
                  </label>
                  <div
                    className={`flex items-center gap-2.5 rounded-[8px] border bg-surface px-4 py-3 transition focus-within:ring-2 ${
                      errors.email
                        ? "border-error-border focus-within:ring-error-border/20"
                        : "border-border-input focus-within:border-focus-ring focus-within:ring-focus-ring/25"
                    }`}
                  >
                    <Image
                      src="/contact/icon-mail.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      maxLength={CONTACT_FIELD_LIMITS.email}
                      placeholder="Personal or work email"
                      value={payload.email}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.email)}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      className="w-full bg-transparent text-sm font-medium text-foreground placeholder:text-muted focus:outline-none"
                    />
                  </div>
                  {errors.email && (
                    <p role="alert" className="text-xs font-medium text-error-text">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Consultation Format */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-service"
                    className="text-sm font-medium text-body"
                  >
                    Consultation Format
                  </label>
                  <div
                    className={`relative flex items-center gap-2.5 rounded-[8px] border bg-surface px-4 py-3 transition focus-within:ring-2 ${
                      errors.service
                        ? "border-error-border focus-within:ring-error-border/20"
                        : "border-border-input focus-within:border-focus-ring focus-within:ring-focus-ring/25"
                    }`}
                  >
                    <Image
                      src="/contact/icon-align.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <select
                      id="contact-service"
                      name="service"
                      value={payload.service}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.service)}
                      onChange={(e) =>
                        handleFieldChange("service", e.target.value)
                      }
                      className="w-full appearance-none bg-transparent pr-6 text-sm font-bold text-body focus:outline-none"
                    >
                      <option value="">Not sure yet</option>
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <Image
                      src="/contact/icon-chevron-down.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="pointer-events-none absolute right-4 size-6"
                    />
                  </div>
                  {errors.service && (
                    <p role="alert" className="text-xs font-medium text-error-text">
                      {errors.service}
                    </p>
                  )}
                </div>

                {/* Message (optional) */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-message"
                    className="text-sm font-medium text-body"
                  >
                    Message (optional)
                  </label>
                  <div
                    className={`flex items-start gap-2.5 rounded-[8px] border bg-surface px-4 py-3 transition focus-within:ring-2 ${
                      errors.message
                        ? "border-error-border focus-within:ring-error-border/20"
                        : "border-border-input focus-within:border-focus-ring focus-within:ring-focus-ring/25"
                    }`}
                  >
                    <Image
                      src="/contact/icon-message.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="mt-0.5 size-6 shrink-0"
                    />
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={3}
                      maxLength={CONTACT_FIELD_LIMITS.message}
                      placeholder='e.g. "I&apos;m a beginner and want to speak confidently."'
                      value={payload.message}
                      disabled={isLoading}
                      aria-invalid={Boolean(errors.message)}
                      onChange={(e) =>
                        handleFieldChange("message", e.target.value)
                      }
                      className="w-full resize-none bg-transparent text-sm font-medium text-foreground placeholder:text-muted focus:outline-none"
                    />
                  </div>
                  {errors.message && (
                    <p role="alert" className="text-xs font-medium text-error-text">
                      {errors.message}
                    </p>
                  )}
                  <p className="text-sm italic text-body">
                    fields marked with an asterisk (
                    <span className="font-medium text-[#e7000b]">*</span>) are
                    required
                  </p>
                </div>
              </div>

              {status.state === "error" && (
                <div
                  role="alert"
                  className="rounded-xl border border-error-border bg-error-tint px-4 py-3 text-xs text-error-text"
                >
                  <p className="font-semibold">{status.message}</p>
                  {status.fallbackMailtoHref && (
                    <a
                      href={status.fallbackMailtoHref}
                      className="mt-2 inline-flex items-center rounded-full bg-error-border px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      Send via Email App Instead
                    </a>
                  )}
                </div>
              )}

              {status.state === "success" && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-success-border bg-success-tint px-4 py-3.5 text-xs text-success-text"
                >
                  <p className="font-semibold">
                    {status.mode === "mailto"
                      ? "Pre-filled Email Draft Ready"
                      : "Your message has been sent."}
                  </p>
                  <p className="mt-1 leading-relaxed">{status.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {status.mailtoHref && (
                      <a
                        href={status.mailtoHref}
                        className="btn-cta-blue inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold"
                      >
                        Open Email App Again
                      </a>
                    )}
                    {status.draftText && (
                      <button
                        type="button"
                        onClick={() => handleCopyText("draft", status.draftText!)}
                        className="inline-flex items-center rounded-full border border-border-subtle bg-surface px-4 py-1.5 text-xs font-semibold text-foreground"
                      >
                        {copiedTarget === "draft"
                          ? "Draft Copied"
                          : "Copy Pre-filled Draft"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-2 py-1 text-xs font-medium text-muted underline"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-cta-blue inline-flex w-full items-center justify-center rounded-[40px] border border-[#8ec5ff] px-6 py-3 text-base font-bold text-[#fffaed] drop-shadow-[0px_3px_1.75px_rgba(21,93,252,0.12)] transition disabled:opacity-65 sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  {isLoading ? "Sending..." : "Request Consultation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
