import type { ProjectExample } from "@/lib/types";

export const syedProfile = {
  name: "Syed Komail Abbas",
  headline: "Senior Full Stack Engineer",
  experienceSummary:
    "6+ years building React, React Native, Next.js, Vue.js, TypeScript, Node.js, AWS, SaaS dashboards, mobile apps, admin portals, marketplaces, real-time features, and payment/logistics flows.",
  services: [
    "React / Next.js frontend development",
    "React Native iOS and Android apps",
    "Vue.js SaaS dashboards",
    "Node.js backend APIs",
    "Supabase auth, database, and RLS implementation",
    "API integrations and automation workflows",
    "AI-assisted development with Cursor, Claude Code, Codex, and ChatGPT",
    "Admin portals and internal tools",
    "Marketplace and logistics platforms",
    "Real-time chat, notifications, and location features",
    "Payments, billing, and subscription UIs"
  ],
  toneRules: [
    "Direct, practical, builder-focused",
    "Short intro, proof, approach, smart questions",
    "Avoid fluffy AI phrases and long paragraphs",
    "Use real shipped work as proof"
  ],
  personalLinks: {
    upwork: "https://www.upwork.com/freelancers/komailshah",
    agency: "https://www.upwork.com/agencies/1873868227378513339/",
    linkedIn: "https://www.linkedin.com/in/komail-shah/",
    github: "https://github.com/komailShah05",
    udemy: "https://www.udemy.com/certificate/UC-70a1ae7d-0dd4-4e5f-bc6e-5039dd08af05/"
  }
};

export const portfolioExamples: ProjectExample[] = [
  {
    id: "club-rally-roam",
    name: "Club Rally & Roam",
    links: [
      "https://apps.apple.com/gb/app/club-rally-and-roam/id6754465680",
      "https://play.google.com/store/apps/details?id=com.rallyroom",
      "https://portal.clubrallyandroam.com/login",
      "https://www.loom.com/share/cfa6132174fc421f9019bdaa406c870f"
    ],
    tags: [
      "react native",
      "mobile app",
      "ios",
      "android",
      "real-time chat",
      "location",
      "push notifications",
      "admin panel",
      "consumer app",
      "supabase"
    ],
    pitchAngle:
      "Built and shipped a React Native mobile app with real-time chat, location-based discovery, push notifications, and an admin portal.",
    proofLine:
      "React Native mobile app with real-time chat, location discovery, push notifications, and admin portal.",
    proposalReady: true,
    proofStatus: "verified"
  },
  {
    id: "mall-maweshi",
    name: "Farmers Hub / Mall Maweshi",
    links: ["https://play.google.com/store/apps/details?id=com.mallMaweshi.android"],
    tags: [
      "marketplace",
      "logistics",
      "react native",
      "next.js",
      "node.js",
      "aws",
      "payments",
      "escrow",
      "analytics",
      "consumer app",
      "api integration"
    ],
    pitchAngle:
      "Built a marketplace platform with mobile and web, backend APIs, AWS deployment, analytics, and payment flows.",
    proofLine:
      "Marketplace platform across mobile/web with backend APIs, AWS deployment, analytics, and payment flows.",
    proposalReady: true,
    proofStatus: "verified"
  },
  {
    id: "killbill-aviate",
    name: "Kill Bill / Aviate",
    links: ["https://aviate.killbill.io/"],
    tags: [
      "vue.js",
      "typescript",
      "saas dashboard",
      "billing",
      "fintech",
      "enterprise ui",
      "testing",
      "java rest api",
      "subscriptions",
      "database design",
      "architecture"
    ],
    pitchAngle:
      "Worked as Senior Vue.js Developer on a production billing platform, integrating Java REST APIs and improving frontend quality and test coverage.",
    proofLine:
      "Production billing/SaaS dashboard work with Vue.js, TypeScript, Java REST APIs, and frontend quality improvements.",
    proposalReady: true,
    proofStatus: "verified"
  },
  {
    id: "contentstudio",
    name: "ContentStudio",
    links: ["https://app.contentstudio.io/"],
    tags: [
      "vue.js",
      "saas platform",
      "scheduling",
      "dashboard",
      "calendar ui",
      "data-heavy ui",
      "social media",
      "workflow",
      "content",
      "marketing",
      "automation",
      "api integration"
    ],
    pitchAngle:
      "Worked on a SaaS scheduling platform with complex UI workflows and dynamic calendar-style interactions.",
    proofLine:
      "SaaS scheduling platform with complex UI workflows, dashboard screens, and calendar-style interactions.",
    proposalReady: true,
    proofStatus: "verified"
  },
  {
    id: "fastvan",
    name: "FastVan",
    links: ["https://fastvan.com/"],
    tags: [
      "logistics",
      "booking",
      "marketplace",
      "web app",
      "operations",
      "customer portal",
      "admin portal",
      "api integration"
    ],
    pitchAngle:
      "Relevant for logistics, booking, marketplace, and operations-heavy web platform work.",
    proofLine:
      "Logistics and booking platform experience with customer-facing workflows.",
    proposalReady: true,
    proofStatus: "verified"
  },
  {
    id: "lnmanager",
    name: "LN Manager",
    links: ["https://www.lnmanager.com/"],
    tags: ["dashboard", "web app", "admin portal", "internal tool", "crm", "workflow"],
    pitchAngle:
      "Relevant for dashboards, internal tools, portals, workflow-heavy web apps, and CRM-style products.",
    proofLine:
      "Dashboard and portal-style web application experience.",
    proposalReady: false,
    proofStatus: "needs_review"
  },
  {
    id: "whodunit-cats",
    name: "Whodunit Cats",
    links: ["https://frontend-dev.whodunitcats.com/"],
    tags: ["frontend", "react", "web app", "interactive ui", "consumer app"],
    pitchAngle:
      "Relevant for polished frontend work, interactive UI, and consumer-facing web experiences.",
    proofLine:
      "Interactive frontend web application experience.",
    proposalReady: false,
    proofStatus: "needs_review"
  }
];
