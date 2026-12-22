"use client";

import Image from "next/image";
import { useState } from "react";
import { BENEFITS_CONTENT } from "@/content/landing";

const STEP_BARS = [
  { height: "7.7%", color: "#8ec5ff" },
  { height: "15.4%", color: "#51a2ff" },
  { height: "23.1%", color: "#2b7fff" },
  { height: "30.8%", color: "#1447e6" },
  { height: "38.5%", color: "#155dfc" },
  { height: "46.2%", color: "#bedbff" },
  { height: "53.8%", color: "#8ec5ff" },
  { height: "61.5%", color: "#51a2ff" },
  { height: "69.2%", color: "#2b7fff" },
  { height: "76.9%", color: "#1447e6" },
  { height: "84.6%", color: "#155dfc" },
  { height: "92.3%", color: "#1447e6" },
  { height: "100%", color: "#51a2ff" },
] as const;

const PLAN_X_MARKERS = [
  { left: "18.3%", top: "63%" },
  { left: "28.5%", top: "22%" },
  { left: "48.5%", top: "22%" },
  { left: "68.5%", top: "22%" },
  { left: "38.5%", top: "64%" },
  { left: "58.6%", top: "64%" },
  { left: "78.6%", top: "64%" },
] as const;

function BenefitCardGraphic({ id }: { id: string }) {
  if (id === "understand") {
    return (
      <div className="relative flex-1 w-full">
        <div className="absolute left-[7.5%] top-[45%] size-5 rounded-full bg-primary sm:size-6" />
        <div className="absolute left-[9.3%] right-[9.3%] top-[28%] h-[46%]">
          <Image
            src="/benefits/vector-understand.svg"
            alt=""
            width={419}
            height={51}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="absolute right-[7.5%] top-[45%] size-5 rounded-full bg-accent sm:size-6" />
      </div>
    );
  }

  if (id === "speak") {
    return (
      <div className="flex flex-1 w-full items-end justify-center gap-1 pt-2">
        {STEP_BARS.map((bar, idx) => (
          <div
            key={idx}
            style={{ height: bar.height, backgroundColor: bar.color }}
            className="min-w-px flex-1"
          />
        ))}
      </div>
    );
  }

  if (id === "follow") {
    return (
      <div className="relative flex-1 w-full">
        <div className="absolute left-[10.5%] right-[9.2%] top-[36%] h-[42%]">
          <Image
            src="/benefits/vector-follow-1.svg"
            alt=""
            width={418}
            height={51}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="absolute left-[10.6%] right-[9.1%] top-[42%] h-[42%]">
          <Image
            src="/benefits/vector-follow-2.svg"
            alt=""
            width={418}
            height={51}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="absolute left-[7.5%] top-[45%] size-5 rounded-full bg-primary sm:size-6" />
        <div className="absolute right-[7.5%] top-[45%] size-5 rounded-full bg-accent sm:size-6" />
      </div>
    );
  }

  return (
    <div className="relative flex-1 w-full">
      <div className="absolute left-[10.6%] right-[9.1%] top-[32%] h-[42%]">
        <Image
          src="/benefits/vector-plan.svg"
          alt=""
          width={418}
          height={50}
          className="h-full w-full object-contain"
        />
      </div>
      <div className="absolute left-[7.5%] top-[45%] size-5 rounded-full bg-primary sm:size-6" />
      <div className="absolute right-[7.5%] top-[45%] size-5 rounded-full bg-accent sm:size-6" />
      {PLAN_X_MARKERS.map((marker, idx) => (
        <div
          key={idx}
          style={{ left: marker.left, top: marker.top }}
          className="absolute size-5 sm:size-6"
        >
          <Image
            src="/benefits/tabler-icon-x.svg"
            alt=""
            width={24}
            height={24}
            className="h-full w-full"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Your Benefits section (#benefits) sliced from Figma node 892:2278:
 * interactive benefit list on the left paired with 4 visual progress cards on the right.
 */
export function BenefitsSection() {
  const [activeId, setActiveId] = useState<string>(BENEFITS_CONTENT.items[0].id);

  return (
    <section
      id="benefits"
      className="benefits-ambient-bg scroll-mt-16 border-b border-border-subtle py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-[1376px] px-5 sm:px-8">
        <div className="flex flex-col gap-4 sm:gap-8 lg:gap-12">
          {/* Centered Your Benefits Pill */}
          <div className="flex justify-center">
            <div className="inline-flex items-center rounded-[40px] border border-[#fffaed] bg-surface px-[21px] py-[13px] drop-shadow-[0px_2px_1.25px_rgba(250,175,0,0.08)]">
              <span className="bg-gradient-to-b from-accent to-accent-strong bg-clip-text text-base font-bold text-transparent">
                {BENEFITS_CONTENT.sectionTitle}
              </span>
            </div>
          </div>

          {/* Two-column Benefits List & Visual Cards (cards hidden on mobile per Figma 892:2619) */}
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:px-8">
            {/* Left Interactive Benefit List */}
            <div className="flex flex-col items-center gap-4 lg:col-span-6 lg:items-start">
              {BENEFITS_CONTENT.items.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <div key={item.id} className="w-full">
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      aria-expanded={isActive}
                      className={`w-full text-center font-sans text-[24px] font-medium leading-[1.2] tracking-tight transition-colors sm:text-[36px] lg:text-left xl:text-[48px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring ${
                        isActive
                          ? "text-foreground"
                          : "text-muted hover:text-foreground"
                      }`}
                    >
                      {item.title}
                    </button>

                    {isActive && (
                      <ul className="mt-1 list-disc space-y-0.5 pl-6 text-left text-[16px] leading-[1.5] text-body lg:mt-2.5 lg:space-y-1">
                        {item.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Visual Card Stack (desktop only per Figma 892:2619) */}
            <div className="hidden w-full flex-col gap-6 lg:col-span-6 lg:flex lg:items-end">
              <div className="flex w-full max-w-[520px] flex-col gap-6">
                {BENEFITS_CONTENT.items.map((item) => {
                  const isActive = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      aria-label={`Select benefit: ${item.title}`}
                      className={`flex h-[128px] w-full flex-col items-start justify-between overflow-hidden rounded-[8px] border bg-surface text-left shadow-[0px_2px_1.5px_0px_rgba(0,0,0,0.04)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                        isActive
                          ? "border-primary/60 ring-2 ring-primary/20"
                          : "border-[#d4d4d8] hover:border-border-hover"
                      }`}
                    >
                      <BenefitCardGraphic id={item.id} />
                      <div className="h-[8px] w-[59%] shrink-0 rounded-full bg-accent" />
                    </button>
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
