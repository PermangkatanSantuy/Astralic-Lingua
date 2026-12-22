export type NavLinkItem = {
  id: "overview" | "benefits" | "formats" | "contact";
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
  { id: "benefits", label: "Benefits", href: "#benefits" },
  { id: "formats", label: "Formats", href: "#formats" },
  { id: "contact", label: "Contact Us", href: "#contact" },
];

export const HERO_CONTENT = {
  badgeTag: "Mentor",
  badgeText: "Coach that teach you, live",
  headlinePrefix: "Find the Most Suitable",
  headlineAccent: "English Mentor",
  headlineSuffix: "for You.",
  subtitle:
    "Sessions of 1-3 hours, planned around your level. No experience needed. Your first consultation is free.",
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
    value: "1 to 40",
    label: "Learners",
    sublabel: "from 1:1 to 40 people, up to You.",
  },
  {
    value: "1-3",
    label: "Hours",
    sublabel: "per Session.",
  },
  {
    value: "FREE",
    label: "First consultation",
    sublabel: "online, with Us.",
  },
] as const;

export const EXPERTISE_CONTENT = {
  headlineAccent: "Personalised",
  headlineRest: "Live English Mentoring, Built Around You.",
  sectionTitle: "Formats",
  sectionSubtitle:
    "We help you to increase your English Skills Proficiency. Skillful. Fluent. Professional.",
  categories: [
    {
      id: "one-to-one",
      title: "One-to-One",
      image: "/formats/one-to-one.png",
      tags: ["1 Learner", "English Camp", "English Class"],
      description: "Your mentor's full attention, shaped around your level.",
      featured: true,
    },
    {
      id: "small-group",
      title: "Small Group",
      image: "/formats/small-group.png",
      tags: ["2-5 Learners", "Your own Pace", "Lots of speaking"],
      description: "Learn alongside others and still get personal attention.",
    },
    {
      id: "class",
      title: "Class",
      image: "/formats/class.png",
      tags: ["5-10 Learners", "Structured", "Some speaking time"],
      description: "Follow a structured lesson together with your classmates.",
    },
    {
      id: "large-class",
      title: "Large Class",
      image: "/formats/large-class.png",
      tags: ["10-40 Learners", "Classroom", "Less speaking time"],
      description: "Learn the basics step by step with a large group.",
    },
  ] satisfies (ExpertiseCategory & { image: string })[],
} as const;

export const BENEFITS_CONTENT = {
  sectionTitle: "Your Benefits",
  sectionSubtitle:
    "We help you to increase your English Skills Proficiency. Skillful. Fluent. Professional.",
  items: [
    {
      id: "understand",
      title: "Understand what You need",
      summary:
        "Structured reading and vocabulary guidance matched to your level.",
      bullets: [
        "Read texts chosen for beginners.",
        "Learn the words that appear most often.",
        "Build the habit of reading in English.",
      ],
      highlightMetric: "Reading & Vocab",
      highlightCaption: "Chosen texts & high-frequency words for your level",
    },
    {
      id: "speak",
      title: "Speak without freezing",
      summary:
        "Build real-world speaking fluency with supportive live coaching.",
      bullets: [
        "Practice real conversations with live mentor feedback.",
        "Build vocabulary and sentence flow step by step.",
        "Gain confidence for presentations, classes, and meetings.",
      ],
      highlightMetric: "Live Speaking",
      highlightCaption: "Interactive sessions with real-time mentor feedback",
    },
    {
      id: "follow",
      title: "Follow what you hear",
      summary:
        "Train ear accuracy across accents, pacing, and live discussions.",
      bullets: [
        "Train listening comprehension with guided audio and live speech.",
        "Catch key ideas and natural pacing without getting lost.",
        "Improve pronunciation and active listening together.",
      ],
      highlightMetric: "Active Listening",
      highlightCaption: "Clear comprehension across natural English pacing",
    },
    {
      id: "plan",
      title: "Start with a clear plan",
      summary:
        "Begin with a free consultation and a roadmap built around your goals.",
      bullets: [
        "Get a structured roadmap tailored to your current level.",
        "Track steady progress across 1-3 hour focused sessions.",
        "Begin with a free online consultation to set your goals.",
      ],
      highlightMetric: "Clear Roadmap",
      highlightCaption: "Free online consultation and tailored study path",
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
