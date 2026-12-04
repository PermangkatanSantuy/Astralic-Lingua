export type NavLinkItem = {
  id: "overview" | "expertise" | "benefits" | "contact";
  label: string;
  href: `#${string}`;
};

export type ExpertiseCategory = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  featured?: boolean;
};

export type BenefitItem = {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
  highlightMetric: string;
  highlightCaption: string;
};

export type ContactMode = "mailto" | "mock" | "live";

function resolveContactMode(value?: string): ContactMode {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "mock" || normalized === "live" || normalized === "mailto") {
    return normalized;
  }
  return "mailto";
}

export const CONTACT_CONFIG = {
  /** Override via NEXT_PUBLIC_CONTACT_EMAIL once Keishin confirms the official Lingua Gmail. */
  recipientEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "astralic.lingua@gmail.com",
  defaultSubject: "[Astralic Lingua] Service Inquiry",
  phonePlaceholder: "+62 812-3456-7890 (Placeholder)",
  instagramHandle: "@astralic.tup",
  instagramUrl:
    "https://www.instagram.com/astralic.tup?knvt=MW9ncXBxZzY3ZzE5NQ==",
  addressPlaceholder: "Telkom University Purwokerto, Central Java",
  /**
   * "mailto" is the primary demo path per Gantt Sacrifice #1.
   * Switch to "mock" to test async POST UX locally, or "live" when /api/contact is ready.
   */
  mode: resolveContactMode(process.env.NEXT_PUBLIC_CONTACT_MODE),
} as const;

export const SITE_METADATA = {
  brandName: "lingua",
  fullBrandName: "Astralic Lingua",
  title: "Astralic Lingua — Connecting English Talents with Real-World Needs",
  description:
    "Verified English mentors, tutors, translators, MCs, and institutional training programs by UKM Astralic Telkom University Purwokerto.",
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { id: "overview", label: "Overview", href: "#overview" },
  { id: "expertise", label: "Expertise", href: "#expertise" },
  { id: "benefits", label: "Benefits", href: "#benefits" },
  { id: "contact", label: "Contact Us", href: "#contact" },
];

export const HERO_CONTENT = {
  badgeTag: "Mentor",
  badgeText: "Coach that teach you, live",
  headlinePrefix: "Find the Most Suitable",
  headlineAccent: "English Mentor",
  headlineSuffix: "for Your Institution",
  leftBlurb:
    "We provide you the best suitable talent you need specifically at English mentorship from private sessions to institutional level.",
  rightBlurb:
    "From tailored tutoring and test preparation to bilingual event hosting and corporate upskilling — matched to your schedule.",
  primaryCta: "Get Started",
  secondaryCta: "See how it works",
  imageCaption: "Placeholder: Live English mentorship & institutional workshop preview",
} as const;

export const CLIENT_LOGOS = [
  { id: "partner-1", name: "Partner School A" },
  { id: "partner-2", name: "Campus Org B" },
  { id: "partner-3", name: "Institution C" },
  { id: "partner-4", name: "Community D" },
  { id: "partner-5", name: "Corporate E" },
] as const;

export const EXPERTISE_STATS = [
  {
    value: "80+",
    label: "People",
    sublabel: "IELTS Score Increased",
  },
  {
    value: "100+",
    label: "People",
    sublabel: "TOEFL ITP Score Increased",
  },
  {
    value: "64+",
    label: "Sessions",
    sublabel: "Completed",
  },
] as const;

export const EXPERTISE_CONTENT = {
  headlineAccent: "PERSONALISED",
  headlineRest: "TRAINING BY MENTOR ACROSS THE FULL SPECTRUM OF ENGLISH",
  sectionTitle: "Our Expertise",
  sectionSubtitle:
    "We help you to increase your English Skills Proficiency. Skillful. Fluent. Professional.",
  categories: [
    {
      id: "education",
      title: "Education",
      tags: [
        "Private Tutor",
        "English Camp",
        "English Class",
        "English Test",
        "Placement Test",
      ],
      description: "Academic growth and skill development.",
      featured: true,
    },
    {
      id: "professional",
      title: "Professional",
      tags: [
        "Translation",
        "Proofreading",
        "Content Writing",
        "Business English",
      ],
      description: "High-quality editorial and corporate communication.",
    },
    {
      id: "event",
      title: "Event",
      tags: [
        "Master of Ceremony",
        "Moderator",
        "Speaking Partner",
        "Event Support",
      ],
      description: "Confident, fluent talent for live engagement.",
    },
    {
      id: "institutional",
      title: "Institutional",
      tags: [
        "Corporate Training",
        "Workshop",
        "Seminar",
        "English Program",
      ],
      description: "Comprehensive upskilling for teams and institutions.",
    },
  ] satisfies ExpertiseCategory[],
} as const;

export const BENEFITS_CONTENT = {
  sectionTitle: "Your Benefits",
  sectionSubtitle:
    "We help you to increase your English Skills Proficiency. Skillful. Fluent. Professional.",
  items: [
    {
      id: "proficiency",
      title: "Increased Proficiency",
      summary:
        "Structured mentorship matched to your target goals, level, and timeline.",
      bullets: [
        "We provide you suitable mentor for your needs",
        "We can check our talents (mentors), or we pick it for you",
        "Specific materials to fit your issue in English",
        "English practice, live",
        "Improve your scores in certifications such as TOEFL ITP, IELTS, etc",
        "Improvement Guarantee: tailored follow-up support if targets fall short",
      ],
      highlightMetric: "Goal-Matched",
      highlightCaption: "Personalised curriculum & verified Astralic mentors",
    },
    {
      id: "reading",
      title: "Reading Comprehension",
      summary:
        "Master academic texts, test passages, and business documents with clarity.",
      bullets: [
        "Skimming, scanning, and inference strategies for TOEFL/IELTS",
        "Academic paper & workplace document comprehension drills",
        "Guided vocabulary expansion in real context",
      ],
      highlightMetric: "Academic & Test",
      highlightCaption: "Faster comprehension with targeted passage feedback",
    },
    {
      id: "speaking",
      title: "Speaking Fluency",
      summary:
        "Build real-world confidence for interviews, presentations, and live events.",
      bullets: [
        "Interactive 1-on-1 or small-group speaking sessions",
        "Pronunciation, pacing, and public speaking coaching",
        "Real-time feedback from experienced bilingual MCs & speakers",
      ],
      highlightMetric: "Live Practice",
      highlightCaption: "Confident delivery for meetings, classes, and stages",
    },
    {
      id: "listening",
      title: "Listening Precisely",
      summary:
        "Train ear accuracy across accents, lectures, and fast-paced discussions.",
      bullets: [
        "Note-taking techniques for seminars and listening sections",
        "Exposure to varied international English accents",
        "Practical comprehension exercises for real conversations",
      ],
      highlightMetric: "Active Ear",
      highlightCaption: "Catch key details accurately in live & recorded audio",
    },
  ] satisfies BenefitItem[],
} as const;

export const CONTACT_SECTION_CONTENT = {
  eyebrowLeft: "Contact Us",
  eyebrowRight: "Let's Connect",
  headlineTop: "Call Us Out And",
  headlineBottom: "Start Improving Your English",
  ctaLabel: "Get Started",
  footerDescription:
    "External English talent & solutions platform by UKM Astralic, Telkom University Purwokerto. Connecting verified talents with schools, institutions, and teams.",
  copyright: "© 2026 Astralic Lingua — Telkom University Purwokerto. All rights reserved.",
} as const;
