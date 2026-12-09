import Image from "next/image";
import { EXPERTISE_CONTENT, EXPERTISE_STATS } from "@/content/landing";

/**
 * Top Personalized Mentoring banner (#expertise) sliced from Figma node 892:2235.
 * Placed inside the shared Hero-Expertise ambient gradient canvas.
 */
export function MentoringIntroSection() {
  return (
    <section
      id="expertise"
      className="scroll-mt-16 border-b border-border-subtle py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1376px] px-5 sm:px-8">
        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <h2 className="w-full max-w-[825px] text-center font-sans text-[36px] font-bold leading-[1.2] tracking-normal text-[#3f3f47] sm:text-5xl lg:text-left lg:text-[56px] xl:text-[64px] xl:leading-[76.8px]">
            <span className="text-accent">
              {EXPERTISE_CONTENT.headlineAccent}
            </span>{" "}
            {EXPERTISE_CONTENT.headlineRest}
          </h2>

          <div className="w-full max-w-[407px] shrink-0 pt-3 lg:pb-[23px] lg:pr-[34px] lg:pt-0">
            <div className="relative">
              {/* Back blue card (Figma 892:2240: #bedbff fill, #51a2ff stroke, 70% opacity) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1.5 -top-2.5 bottom-2.5 flex flex-col gap-4 rounded-[16px] border border-[#51a2ff] bg-[#bedbff] p-2 opacity-70 lg:inset-0 lg:translate-x-[34px] lg:translate-y-[22.5px]"
              >
                {EXPERTISE_STATS.map((stat) => (
                  <div
                    key={`ghost-${stat.sublabel}`}
                    className="h-[67px] w-full flex-1 rounded-[12px] border border-[#8ec5ff] bg-[#dbeafe]"
                  />
                ))}
              </div>

              {/* Front zinc container (Figma 892:2259: #e4e4e7 fill, #d4d4d8 border, 8px padding, 16px gap) */}
              <div className="relative flex flex-col gap-4 rounded-[16px] border border-[#d4d4d8] bg-[#e4e4e7] p-2 backdrop-blur-[3px]">
                {EXPERTISE_STATS.map((stat) => {
                  const isLongValue = stat.value.length > 4;
                  return (
                    <div
                      key={stat.sublabel}
                      className="flex items-center gap-4 rounded-[12px] border border-[#d4d4d8] bg-surface px-2 py-0.5"
                    >
                      <div className="flex size-16 shrink-0 items-center justify-center rounded-[8px]">
                        <span
                          className={`font-black leading-none whitespace-nowrap text-[#2b7fff] ${
                            isLongValue ? "text-[16px]" : "text-[20px]"
                          }`}
                        >
                          {stat.value}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 py-2">
                        <p className="font-sans text-[20px] font-bold leading-tight text-foreground sm:text-[24px]">
                          {stat.label}
                        </p>
                        <p className="font-sans text-[14px] font-medium leading-snug text-muted sm:text-[16px]">
                          {stat.sublabel}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Formats section (#formats) sliced from Figma node 892:2206:
 * centered Formats pill and 4 mentoring format cards with Figma PNG illustrations.
 */
export function ExpertiseSection() {
  return (
    <section
      id="formats"
      className="scroll-mt-16 border-b border-border-subtle bg-section-alt py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-[1376px] sm:px-8">
        <div className="flex justify-center px-5 sm:px-0">
          <div className="inline-flex items-center rounded-[40px] border border-[#fffaed] bg-surface px-[21px] py-[13px] drop-shadow-[0px_2px_1.25px_rgba(250,175,0,0.08)]">
            <span className="bg-gradient-to-b from-accent to-accent-strong bg-clip-text text-base font-bold text-transparent">
              {EXPERTISE_CONTENT.sectionTitle}
            </span>
          </div>
        </div>

        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:px-0 lg:mt-10 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:pb-0">
          {EXPERTISE_CONTENT.categories.map((category) => {
            const isFeatured = Boolean(category.featured);
            return (
              <article
                key={category.id}
                className={`flex w-[288px] shrink-0 snap-start flex-col justify-between rounded-[16px] border p-2 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] lg:w-auto ${
                  isFeatured
                    ? "education-card-bg border-border-subtle"
                    : "border-[#d4d4d8] bg-[#e4e4e7]"
                }`}
              >
                <div
                  className={`flex min-h-[220px] items-center justify-center overflow-hidden rounded-[12px] sm:min-h-[240px] ${
                    isFeatured ? "" : "bg-[#e4e4e7]"
                  }`}
                >
                  <Image
                    src={category.image}
                    alt={`${category.title} format illustration`}
                    width={192}
                    height={192}
                    className={`size-[176px] object-contain sm:size-[190px] ${
                      isFeatured ? "-rotate-5" : ""
                    }`}
                  />
                </div>

                <div className="flex flex-col gap-4 px-2 py-4">
                  <h3
                    className={`font-sans text-[30px] font-medium leading-tight sm:text-[34px] xl:text-[40px] ${
                      isFeatured ? "text-[#193cb8]" : "text-[#52525c]"
                    }`}
                  >
                    {category.title}
                  </h3>

                  <div className="flex flex-wrap gap-1.5">
                    {category.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-[16px] border px-2.5 py-0.5 font-sans text-sm font-medium leading-[1.4] ${
                          isFeatured
                            ? "border-[#eff6ff] bg-[#fafafa] text-[#155dfc]"
                            : "border-[#d4d4d8] bg-[#f4f4f5] text-[#52525c]"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <p className="font-sans text-sm leading-[1.4] text-[#52525c] sm:text-base">
                    {category.description}
                  </p>

                  <div
                    aria-hidden="true"
                    className={`h-px w-full ${
                      isFeatured ? "bg-[#51a2ff]" : "bg-[#9f9fa9]"
                    }`}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
