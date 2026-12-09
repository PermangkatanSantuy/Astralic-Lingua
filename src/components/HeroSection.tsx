import Image from "next/image";
import { HERO_CONTENT } from "@/content/landing";

/**
 * Overview / Hero section (#overview) sliced from Figma node 892:2211:
 * seamless ambient canvas, Mentor pill, Satoshi 64px display headline,
 * 1-line subtitle, classroom photo with subtle dark scrim, and scroll CTA.
 */
export function HeroSection() {
  return (
    <section
      id="overview"
      className="-mt-16 scroll-mt-16 pb-10 pt-28 sm:pb-16 sm:pt-[140px]"
    >
      <div className="mx-auto flex max-w-[1376px] flex-col items-center gap-8 px-5 text-center sm:px-8">
        {/* Hero Title Group */}
        <div className="flex w-full flex-col items-center gap-4">
          {/* Top Mentor Pill (Figma 892:2214) */}
          <div className="inline-flex items-center rounded-[40px] border border-[#e4e4e7] bg-[#fcfbfa]">
            <span className="inline-flex items-center justify-center rounded-[40px] border border-[#2b7fff] bg-gradient-to-b from-[#155dfc] to-[#8ec5ff] px-2.5 py-1 font-sans text-[15px] font-bold leading-none text-[#f4f8ed] sm:text-[16px]">
              {HERO_CONTENT.badgeTag}
            </span>
            <span className="pl-3 pr-4 font-sans text-[13px] font-normal leading-normal text-[#5f5f5f] sm:text-[14px]">
              {HERO_CONTENT.badgeText}
            </span>
          </div>

          {/* Display Headline (Figma 892:2215: Satoshi Bold 64px / Regular 64px amber) */}
          <h1 className="max-w-[992px] font-sans text-[36px] font-bold leading-[1.2] tracking-normal text-foreground sm:text-5xl lg:text-[64px] lg:leading-[76.8px]">
            <span className="block">{HERO_CONTENT.headlinePrefix}</span>
            <span className="block sm:whitespace-nowrap">
              <span className="block font-normal text-accent sm:inline">
                {HERO_CONTENT.headlineAccent}
              </span>{" "}
              <span className="block sm:inline">
                {HERO_CONTENT.headlineSuffix}
              </span>
            </span>
          </h1>

          {/* Subtitle (Figma 892:2219: Satoshi Regular 16px/24px, single line on desktop) */}
          <p className="font-sans text-[14px] font-normal leading-[22px] text-body sm:text-[16px] sm:leading-[24px] md:whitespace-nowrap">
            {HERO_CONTENT.subtitle}
          </p>
        </div>

        {/* Center Classroom Visual (Figma 892:2222: 376x212, rounded-16px, 20% dark overlay) */}
        <div className="relative aspect-[376/212] w-full max-w-[376px] overflow-hidden rounded-[16px]">
          <Image
            src="/hero/hero-mentoring.png"
            alt="Live English mentoring session in a classroom"
            fill
            priority
            sizes="(max-width: 640px) 100vw, 376px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[16px] bg-black/20"
          />
        </div>

        {/* Scroll Indicator CTA (Figma 892:2230) */}
        <a
          href="#expertise"
          className="inline-flex flex-col items-center justify-center gap-1 rounded-[20px] px-3 py-2 text-[14px] font-semibold text-[#19240f] transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring"
        >
          <span>{HERO_CONTENT.secondaryCta}</span>
          <Image
            src="/hero/chevrons-down.svg"
            alt=""
            width={24}
            height={24}
            className="size-6"
          />
        </a>
      </div>
    </section>
  );
}
