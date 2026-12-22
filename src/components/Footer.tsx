import Image from "next/image";

/**
 * Footer section sliced from Figma nodes 892:2480 & 892:2484:
 * #193cb8 background, mission statement on left, vertically distributed
 * Quick Links, Where to Find Us, and Privacy Notes on right, wordmark & copyright below.
 */
export function Footer() {
  return (
    <footer className="bg-[#193cb8] px-5 py-8 text-white sm:px-8 lg:px-16">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-12">
        <div className="flex flex-col items-start justify-between gap-10 py-6 lg:min-h-[680px] lg:flex-row lg:items-stretch lg:py-8">
          {/* Left Mission Statement (Figma 892:2482: w-624px, py-64px) */}
          <div className="w-full max-w-[624px] lg:py-16">
            <p className="font-sans text-[28px] font-medium leading-[1.2] sm:text-[38px] lg:text-[48px] lg:leading-[57.6px]">
              Astralic Lingua offers live English mentoring for beginners,
              one-to-one or in groups.
            </p>
          </div>

          {/* Right Info Columns (Figma 892:2484: generous vertical spacing, smaller crisp links) */}
          <div className="grid w-full gap-10 sm:grid-cols-3 lg:flex lg:w-auto lg:flex-col lg:items-start lg:justify-between lg:gap-20 lg:py-16">
            <div className="flex flex-col gap-2 lg:px-[19px]">
              <p className="text-[13px] font-bold leading-[20px] text-[#51a2ff]">
                Quick Links
              </p>
              <ul className="flex flex-col gap-1.5 text-[14px] leading-[22px]">
                <li>
                  <a href="#overview" className="hover:underline">
                    Overview
                  </a>
                </li>
                <li>
                  <a href="#expertise" className="hover:underline">
                    Our Expertise
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="hover:underline">
                    Benefits
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:underline">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 lg:px-[19px]">
              <p className="text-[13px] font-bold leading-[20px] text-[#51a2ff]">
                Where to Find Us
              </p>
              <ul className="flex flex-col gap-1.5 text-[14px] leading-[22px]">
                <li>
                  <a
                    href="mailto:astralic@ittelkom-pwt.ac.id"
                    className="inline-flex items-center gap-1.5 hover:underline"
                  >
                    <Image
                      src="/footer/icon-mail.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="size-5 shrink-0"
                    />
                    <span className="break-all">
                      astralic@ittelkom-pwt.ac.id
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://instagram.com/astralic.tup"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:underline"
                  >
                    <Image
                      src="/footer/icon-instagram.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="size-5 shrink-0"
                    />
                    <span>@astralic.tup</span>
                  </a>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Image
                    src="/footer/icon-map-pin.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="size-5 shrink-0"
                  />
                  <span>Jl. DI Panjaitan</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 lg:px-[19px]">
              <p className="text-[13px] font-bold leading-[20px] text-[#51a2ff]">
                Privacy Notes
              </p>
              <p className="text-[14px] leading-[22px]">
                We only use your details to respond to your inquiry.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Divider, Large Wordmark & Copyright */}
        <div className="flex flex-col items-center gap-4 border-t border-white/25 pt-6">
          <Image
            src="/footer/lingua-white.svg"
            alt="Astralic Lingua"
            width={548}
            height={240}
            className="h-auto w-full max-w-[320px] sm:max-w-[460px] lg:max-w-[548px]"
          />
          <p className="text-center text-xs text-white/90 sm:text-sm">
            ©UKM Astralic Telkom University Purwokerto, 2026, All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
