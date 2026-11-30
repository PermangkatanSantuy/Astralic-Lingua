import Image from "next/image";
import { EXPERTISE_CONTENT, EXPERTISE_STATS } from "@/content/landing";

/**
 * Expertise section (#expertise): responsive mobile 375px layout (32px+ medium
 * centered headline, top-offset blue stat backdrop, full-scale single-column cards)
 * and desktop 12-col layout (4-line uppercase headline, bottom-right blue backdrop).
 */
export function ExpertiseSection() {
  return (
    <section
      id="expertise"
      className="scroll-mt-16 border-b border-border-subtle pb-10 pt-8 sm:pb-20 sm:pt-14"
    >
      <div className="mx-auto max-w-[1376px] px-5 sm:px-8">
        {/* Top Row: Responsive Headline + Layered Stat Cards */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <h2 className="text-center text-[32px] font-medium leading-[1.2] tracking-tight text-body sm:text-4xl lg:text-left lg:text-[48px] lg:font-light lg:uppercase lg:leading-[1.15] xl:text-[54px]">
              <span className="block font-bold text-accent lg:inline">
                Personalised
              </span>{" "}
              training
              <br className="hidden lg:inline" /> by mentor
              <br className="lg:hidden" /> across the
              <br className="hidden lg:inline" /> full
              <br className="lg:hidden" /> spectrum of
              <br className="hidden lg:inline" /> English
            </h2>
          </div>

          <div className="flex min-w-0 justify-center lg:col-span-5 lg:justify-end">
            <div className="w-full max-w-[445px] pt-3 lg:pb-8 lg:pr-7 lg:pt-0">
              <div className="relative">
                {/* Back blue card: peeks along top on mobile, shifts right & down on desktop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1.5 -top-2.5 bottom-2.5 rounded-2xl border border-[#51A2FF] bg-[#BEDBFF] p-2.5 opacity-70 lg:inset-0 lg:translate-x-6 lg:translate-y-7"
                >
                  <div className="flex h-full flex-col justify-between gap-3">
                    {EXPERTISE_STATS.map((stat) => (
                      <div
                        key={`ghost-${stat.sublabel}`}
                        className="flex-1 rounded-xl border border-[#8EC5FF] bg-[#DBEAFE]"
                      />
                    ))}
                  </div>
                </div>

                {/* Front zinc container with 3 white stat cards */}
                <div className="relative flex flex-col gap-2.5 rounded-2xl border border-[#D4D4D8] bg-[#E4E4E7] p-2.5 shadow-[var(--shadow-card)]">
                  {EXPERTISE_STATS.map((stat) => (
                    <div
                      key={stat.sublabel}
                      className="flex items-center gap-4 rounded-xl border border-border-subtle bg-surface px-4 py-3.5 shadow-2xs sm:gap-5 sm:px-5"
                    >
                      <span className="w-16 shrink-0 text-right text-2xl font-bold tracking-tight text-[#2B7FFF]">
                        {stat.value}
                      </span>
                      <div className="min-w-0">
                        <p className="text-lg font-bold leading-tight text-foreground">
                          {stat.label}
                        </p>
                        <p className="text-sm text-muted">{stat.sublabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Our Expertise Pill */}
        <div className="mt-10 flex justify-center sm:mt-16">
          <span className="inline-flex items-center rounded-full border border-border-subtle bg-surface px-7 py-2.5 text-base font-semibold text-accent shadow-[var(--shadow-card)] sm:text-sm sm:px-6 sm:py-2">
            {EXPERTISE_CONTENT.sectionTitle}
          </span>
        </div>

        {/* 4 Expertise Cards (1-col on 375px mobile, 4-col on desktop) */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERTISE_CONTENT.categories.map((category) => {
            const isEducation = Boolean(category.featured);
            return (
              <article
                key={category.id}
                className={`flex flex-col justify-between rounded-2xl border border-border-subtle p-6 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] sm:p-5 ${
                  isEducation ? "education-card-bg" : "bg-[#EBEBED]"
                }`}
              >
                <div>
                  {/* Media Area */}
                  <div
                    className={`flex h-56 items-center justify-center rounded-xl sm:h-44 ${
                      isEducation
                        ? ""
                        : "border border-dashed border-border-subtle bg-surface/75"
                    }`}
                  >
                    {isEducation ? (
                      <Image
                        src="/education-book.svg"
                        alt="Education book illustration"
                        width={149}
                        height={174}
                        className="h-44 w-auto -rotate-6 sm:h-36"
                      />
                    ) : (
                      <span className="text-sm font-medium text-muted sm:text-xs">
                        Visual Placeholder
                      </span>
                    )}
                  </div>

                  {/* Category Title */}
                  <h3
                    className={`mt-5 text-[34px] font-medium leading-tight sm:text-[28px] lg:text-2xl ${
                      isEducation ? "text-primary-pressed" : "text-foreground"
                    }`}
                  >
                    {category.title}
                  </h3>

                  {/* Service Pills */}
                  <div className="mt-3.5 flex flex-wrap gap-2 sm:gap-1.5">
                    {category.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full border border-border-subtle bg-surface px-3.5 py-1.5 text-sm font-medium sm:px-3 sm:py-1 sm:text-xs ${
                          isEducation ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Caption & Accent Divider */}
                <div className="mt-6 sm:mt-5">
                  <p className="text-base leading-relaxed text-body sm:text-sm">
                    {category.description}
                  </p>
                  <div
                    aria-hidden="true"
                    className={`mt-4 h-px w-full ${
                      isEducation ? "bg-primary/55" : "bg-border-input/40"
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
