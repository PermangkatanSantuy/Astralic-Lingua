import { CLIENT_LOGOS, HERO_CONTENT } from "@/content/landing";

/**
 * Overview / Hero section (#overview) aligned with the Figma layout:
 * wide rounded card container, badge, two-line headline, and 3-column
 * desktop composition with left/right green copy flanking the center visual.
 */
export function HeroSection() {
  return (
    <section id="overview" className="scroll-mt-20 pt-3 sm:pt-4">
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="rounded-3xl border border-[#e6eedc] bg-surface px-5 py-8 shadow-sm sm:px-8 sm:py-10 lg:px-14 lg:py-12">
          {/* Top Mentor pill */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2.5 rounded-[40px] border border-border-subtle bg-surface p-[3px] pr-3.5 text-xs sm:text-sm">
              <span className="badge-mentor-sushi inline-flex h-8 items-center justify-center rounded-[40px] px-3 font-semibold">
                {HERO_CONTENT.badgeTag}
              </span>
              <span className="text-muted">{HERO_CONTENT.badgeText}</span>
            </div>
          </div>

          {/* Centered Headline */}
          <h1 className="mx-auto mt-6 max-w-4xl text-center text-3xl font-light leading-tight tracking-tight text-foreground sm:text-5xl sm:leading-[1.16]">
            <span className="block">{HERO_CONTENT.headlinePrefix}</span>
            <span className="block">
              <span className="font-medium text-[#6B9638]">
                {HERO_CONTENT.headlineAccent}
              </span>{" "}
              {HERO_CONTENT.headlineSuffix}
            </span>
          </h1>

          {/* 3-Column Desktop Layout: Left Green Copy | Center Visual | Right Green Copy + CTAs */}
          <div className="mt-8 grid items-end gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-8">
            {/* Left Copy (below image on mobile, left flank aligned to bottom on desktop) */}
            <p className="order-2 text-sm leading-relaxed text-[#5D7E32] lg:order-1 lg:pb-2">
              {HERO_CONTENT.leftBlurb}
            </p>

            {/* Center Visual Placeholder */}
            <div className="order-1 w-full lg:order-2">
              <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-gradient-to-br from-surface-tint via-background to-brand-green-soft/40 p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface shadow-sm">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="text-[#5D7E32]"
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

            {/* Right Copy + CTAs (left-aligned text matching Figma) */}
            <div className="order-3 flex flex-col items-start gap-4 text-left lg:pb-1">
              <p className="text-sm leading-relaxed text-[#5D7E32]">
                {HERO_CONTENT.rightBlurb}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#contact"
                  className="btn-cta-orange inline-flex items-center justify-center rounded-[40px] px-6 py-3 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C261]"
                >
                  {HERO_CONTENT.primaryCta}
                </a>
                <a
                  href="#expertise"
                  className="text-sm font-semibold text-foreground underline-offset-4 hover:text-[#5D7E32] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green"
                >
                  {HERO_CONTENT.secondaryCta}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clients / Partners Strip — thicker band with right-to-left marquee */}
      <div className="mt-8 overflow-hidden border-y border-border-subtle bg-surface/80 py-8 sm:py-10">
        <div className="animate-marquee-left flex w-max items-center">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex shrink-0 items-center gap-12 pr-12 sm:gap-20 sm:pr-20 lg:gap-28 lg:pr-28"
            >
              {CLIENT_LOGOS.map((client) => (
                <div
                  key={`${dupIndex}-${client.id}`}
                  className="flex items-center justify-center whitespace-nowrap text-base font-bold tracking-wide text-foreground/75 sm:text-xl"
                >
                  {client.name}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
