"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { NAV_LINKS, SITE_METADATA } from "@/content/landing";

/**
 * Sticky top navigation bar matching Nav-Container-2 in Figma,
 * transitioning from transparent over the Hero ambient gradient to an
 * elevated white surface when scrolling.
 */
export function Navbar() {
  const [activeId, setActiveId] = useState<string>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? "border-b border-border-subtle bg-surface/95 shadow-[var(--shadow-navbar-scroll)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1376px] items-center justify-between px-5 sm:px-8">
        <a
          href="#overview"
          onClick={() => handleLinkClick("overview")}
          aria-label={`${SITE_METADATA.fullBrandName} — Back to top`}
          className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <Image
            src="/lingua-logo.svg"
            alt={SITE_METADATA.fullBrandName}
            width={1680}
            height={601}
            priority
            className="h-7 w-auto sm:h-8"
          />
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleLinkClick(item.id)}
                className={`text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                  isActive
                    ? "font-semibold text-accent"
                    : "text-body hover:text-foreground"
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
            className="btn-cta-blue inline-flex items-center justify-center rounded-full border-2 border-surface px-6 py-2.5 text-sm font-bold shadow-[var(--shadow-card)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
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
          className="inline-flex items-center justify-center rounded-full px-3 py-1.5 text-base font-medium text-foreground transition hover:bg-surface/70 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {mobileOpen ? "Close" : "More"}
        </button>
      </div>

      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 top-16 bottom-0 z-40 bg-drawer-overlay md:hidden"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="relative z-50 border-t border-border-subtle bg-surface px-5 pb-6 pt-4 shadow-[var(--shadow-card-hover)] md:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => handleLinkClick(item.id)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-background font-semibold text-primary"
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
                className="btn-cta-blue mt-2 inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-bold shadow-sm transition"
              >
                Get Started
              </a>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
