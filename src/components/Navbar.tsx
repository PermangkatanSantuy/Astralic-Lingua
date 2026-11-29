"use client";

import Image from "next/image";
import { useState } from "react";
import { NAV_LINKS, SITE_METADATA } from "@/content/landing";

/**
 * Sticky top navigation bar matching the Lingua Figma header
 * with responsive mobile drawer for 375px+ viewports.
 */
export function Navbar() {
  const [activeId, setActiveId] = useState<string>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/80 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#overview"
          onClick={() => handleLinkClick("overview")}
          aria-label={`${SITE_METADATA.fullBrandName} — Back to top`}
          className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green"
        >
          <Image
            src="/lingua-logo.svg"
            alt={SITE_METADATA.fullBrandName}
            width={1680}
            height={601}
            priority
            className="h-7 w-auto"
          />
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleLinkClick(item.id)}
                className={`text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green ${
                  isActive
                    ? "text-brand-amber-bright"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <a
            href="#contact"
            onClick={() => handleLinkClick("contact")}
            className="btn-cta-blue inline-flex items-center justify-center rounded-[40px] px-6 py-3 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155DFC]"
          >
            Get Started
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle text-foreground md:hidden focus-visible:outline-2 focus-visible:outline-brand-green"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {mobileOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-surface px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => handleLinkClick(item.id)}
                  className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-surface-tint text-brand-green-dark"
                      : "text-foreground hover:bg-background"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#contact"
              onClick={() => handleLinkClick("contact")}
              className="btn-cta-blue mt-2 inline-flex items-center justify-center rounded-[40px] px-6 py-3 text-sm font-semibold shadow-sm transition"
            >
              Get Started
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
