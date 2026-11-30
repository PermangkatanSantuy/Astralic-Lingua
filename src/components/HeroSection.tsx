import { HERO_CONTENT } from "@/content/landing";

/**
 * Overview / Hero section (#overview) matching the UI-1/UI-2 Figma foundation:
 * seamless ambient canvas, blue Mentor pill, 2-line display headline with lighter
 * amber accent, visual preview slot, and scroll CTA.
 */
export function HeroSection() {
  return (
    <section
      id="overview"
      className="-mt-16 scroll-mt-16 pb-10 pt-24 sm:pb-20 sm:pt-32"
    >
      <div className="mx-auto flex max-w-[1376px] flex-col items-center px-5 text-center sm:px-8">
        {/* Top Mentor Pill */}
        <div className="inline-flex items-center gap-2.5 rounded-full border border-border-subtle bg-surface/95 p-1 pr-4 shadow-2xs">
          <span className="badge-mentor-blue inline-flex h-8 items-center justify-center rounded-full px-3.5 text-sm font-semibold">
            {HERO_CONTENT.badgeTag}
          </span>
          <span className="text-sm font-medium text-body">
            {HERO_CONTENT.badgeText}
          </span>
        </div>

        {/* Centered Display Headline: 36px on 375px mobile, 60px on desktop */}
        <h1 className="mt-6 max-w-5xl text-[36px] font-semibold leading-[1.18] tracking-tight text-foreground sm:text-5xl lg:text-[56px] xl:text-[64px]">
          <span className="block">{HERO_CONTENT.headlinePrefix}</span>
          <span className="block sm:whitespace-nowrap">
            <span className="block font-light text-accent sm:inline">
              {HERO_CONTENT.headlineAccent}
            </span>{" "}
            <span className="block sm:inline">
              {HERO_CONTENT.headlineSuffix}
            </span>
          </span>
        </h1>

        {/* Center Visual Placeholder */}
        <div className="mt-8 w-full max-w-[460px] sm:mt-10">
          <div className="flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-surface/85 p-6 shadow-[var(--shadow-card)] backdrop-blur-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-background text-primary">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M2 7l10-4 10 4-10 4-10-4z" />
                <path d="M6 10v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-medium text-foreground">
              {HERO_CONTENT.imageCaption}
            </p>
            <p className="mt-1 text-xs text-muted">
              Asset slot ready for Figma UI-2 export
            </p>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <a
          href="#expertise"
          className="mt-8 inline-flex flex-col items-center gap-1.5 text-sm font-semibold text-foreground transition hover:text-primary sm:mt-10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring"
        >
          <span>{HERO_CONTENT.secondaryCta}</span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m7 6 5 5 5-5" />
            <path d="m7 13 5 5 5-5" />
          </svg>
        </a>
      </div>
    </section>
  );
}
