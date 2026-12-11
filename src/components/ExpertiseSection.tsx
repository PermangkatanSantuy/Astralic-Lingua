import { EXPERTISE_CONTENT, EXPERTISE_STATS } from "@/content/landing";

/**
 * Expertise section (#expertise): impact headline, stacked stat cards,
 * and 4 service category cards (Education, Professional, Event, Institutional).
 */
export function ExpertiseSection() {
  return (
    <section id="expertise" className="scroll-mt-20 py-14 sm:py-20">
      <div className="w-full px-4 sm:px-6 lg:px-10">
        {/* Top Row: Big Headline (matched height to stat stack) + Stat Cards */}
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-light uppercase leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[46px] xl:text-[54px]">
              <span className="font-normal text-[#6B9638]">
                {EXPERTISE_CONTENT.headlineAccent}
              </span>{" "}
              {EXPERTISE_CONTENT.headlineRest}
            </h2>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="expertise-facts-card flex w-full max-w-[460px] flex-col gap-3 rounded-2xl p-2 shadow-md">
              {EXPERTISE_STATS.map((stat) => (
                <div
                  key={stat.sublabel}
                  className="flex items-center gap-4 rounded-xl border border-white/30 bg-gradient-to-r from-[#689732] via-[#8eb85d] to-[#cfe1b3] px-5 py-3.5 text-white shadow-xs"
                >
                  <span className="min-w-[3.5rem] text-2xl font-extrabold tracking-tight">
                    {stat.value}
                  </span>
                  <div>
                    <p className="text-base font-semibold leading-tight text-white">
                      {stat.label}
                    </p>
                    <p className="text-xs text-white/95">{stat.sublabel}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section Subheader */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-border-subtle pt-8 sm:flex-row sm:items-end">
          <h3 className="text-xl font-bold text-foreground sm:text-2xl">
            {EXPERTISE_CONTENT.sectionTitle}
          </h3>
          <p className="max-w-sm text-xs leading-relaxed text-muted sm:text-right sm:text-sm">
            {EXPERTISE_CONTENT.sectionSubtitle}
          </p>
        </div>

        {/* 4 Category Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERTISE_CONTENT.categories.map((category) => (
            <article
              key={category.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-md ${
                category.featured
                  ? "border-brand-green/40 bg-brand-green-soft/75"
                  : "border-border-subtle bg-surface"
              }`}
            >
              <div>
                {/* Visual placeholder slot */}
                <div
                  className={`flex h-36 items-center justify-center rounded-xl border ${
                    category.featured
                      ? "border-brand-green/20 bg-brand-green-soft"
                      : "border-dashed border-border-subtle bg-background"
                  }`}
                >
                  {category.featured ? (
                    <svg
                      width="56"
                      height="56"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="text-brand-green-dark"
                      aria-hidden="true"
                    >
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      <path d="M9 7h7M9 11h5" />
                    </svg>
                  ) : (
                    <span className="text-xs font-medium text-muted">
                      Visual Placeholder
                    </span>
                  )}
                </div>

                <h4 className="mt-5 text-xl font-semibold text-foreground">
                  {category.title}
                </h4>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {category.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        category.featured
                          ? "bg-surface/90 text-foreground"
                          : "bg-background text-muted border border-border-subtle"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-muted">
                {category.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
