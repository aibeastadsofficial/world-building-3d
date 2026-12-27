export interface IndustryItem {
  slug: string;
  name: string;
  websiteConcept: string;
  marketingSolution: string;
  recommendedStack: string[];
  accentColor: string;
}

export const INDUSTRIES_WE_SERVE: IndustryItem[] = [
  {
    slug: "real-estate",
    name: "Real Estate",
    websiteConcept: "Interactive 3D property explorers, floor-plan switchers, and virtual site-visit scheduling.",
    marketingSolution: "Geo-targeted lead generation campaigns, Meta & Google search funnels, and CRM routing.",
    recommendedStack: ["Next.js", "Three.js", "Lead CRM", "Local SEO"],
    accentColor: "#2563FF",
  },
  {
    slug: "hospitals-healthcare",
    name: "Hospitals & Healthcare",
    websiteConcept: "Accessible patient portals, doctor directory search, and appointment booking experiences.",
    marketingSolution: "Local healthcare SEO, trust-focused educational content, and compliant patient outreach.",
    recommendedStack: ["Next.js", "WCAG AA", "Technical SEO", "Booking Flow"],
    accentColor: "#00D9FF",
  },
  {
    slug: "jewellery",
    name: "Jewellery",
    websiteConcept: "High-precision PBR 3D product showcases, macro metal/gemstone lighting, and luxury storefronts.",
    marketingSolution: "Visual Instagram/YouTube storytelling, lookbook campaigns, and high-intent shopping ads.",
    recommendedStack: ["Three.js PBR", "Custom E-commerce", "Visual Branding"],
    accentColor: "#7C3AED",
  },
  {
    slug: "clothing-fashion",
    name: "Clothing & Fashion",
    websiteConcept: "Editorial lookbook commerce, dynamic sizing experiences, and fluid motion transitions.",
    marketingSolution: "Creator reels, seasonal launch campaigns, and retargeting funnels across social channels.",
    recommendedStack: ["Headless Storefront", "Motion", "Social Reels"],
    accentColor: "#2563FF",
  },
  {
    slug: "restaurants-hotels",
    name: "Restaurants & Hotels",
    websiteConcept: "Atmospheric storytelling, digital menus, table & suite reservation flows, and spatial previews.",
    marketingSolution: "Local discovery SEO, map pack optimization, and hospitality visual campaigns.",
    recommendedStack: ["Booking Engine", "Local SEO", "Visual Reels"],
    accentColor: "#00D9FF",
  },
  {
    slug: "education",
    name: "Education",
    websiteConcept: "Structured course catalogues, campus virtual tours, and streamlined admission portals.",
    marketingSolution: "Program-specific search acquisition, webinar funnels, and parent/student nurturing.",
    recommendedStack: ["Next.js SSR", "Admissions CRM", "Content SEO"],
    accentColor: "#7C3AED",
  },
  {
    slug: "automobile",
    name: "Automobile",
    websiteConcept: "Interactive 3D vehicle configurators, spec comparisons, and test-drive booking engines.",
    marketingSolution: "Model launch performance ads, dealer locator SEO, and video showcase campaigns.",
    recommendedStack: ["WebGL Configurator", "Performance Ads", "CRM Sync"],
    accentColor: "#2563FF",
  },
  {
    slug: "interior-design",
    name: "Interior Design",
    websiteConcept: "Before-and-after architectural galleries, material libraries, and 3D room walkthroughs.",
    marketingSolution: "Portfolio-led brand positioning, Pinterest & Instagram visual funnels, and design enquiries.",
    recommendedStack: ["3D Showcase", "Case Studies", "Visual Social"],
    accentColor: "#00D9FF",
  },
  {
    slug: "construction",
    name: "Construction",
    websiteConcept: "Project capability showcases, engineering credentials, and RFQ/tender submission portals.",
    marketingSolution: "B2B search visibility, LinkedIn authority building, and commercial lead capture.",
    recommendedStack: ["Corporate Web", "RFQ Portal", "B2B SEO"],
    accentColor: "#7C3AED",
  },
  {
    slug: "ecommerce",
    name: "E-commerce",
    websiteConcept: "Conversion-engineered storefronts with fast checkout, inventory sync, and 3D product views.",
    marketingSolution: "Full-funnel performance marketing, shopping feed optimization, and retention automation.",
    recommendedStack: ["Shopify / Custom", "Payments", "Conversion Analytics"],
    accentColor: "#2563FF",
  },
  {
    slug: "startups",
    name: "Startups",
    websiteConcept: "Category-defining product launches, interactive 3D SaaS demos, and investor-ready narratives.",
    marketingSolution: "Go-to-market positioning, demand generation, and rapid experimentation across channels.",
    recommendedStack: ["Interactive WebGL", "Brand Identity", "Growth Sprints"],
    accentColor: "#00D9FF",
  },
  {
    slug: "corporate-companies",
    name: "Corporate Companies",
    websiteConcept: "Enterprise digital flagships, multi-region architecture, and accessible stakeholder portals.",
    marketingSolution: "Executive brand strategy, organic search authority, and omnichannel B2B pipelines.",
    recommendedStack: ["Enterprise Next.js", "RBAC Portal", "Technical SEO"],
    accentColor: "#7C3AED",
  },
  {
    slug: "beauty-wellness",
    name: "Beauty & Wellness",
    websiteConcept: "Sensory digital storefronts, ritual builders, and luminous packaging 3D displays.",
    marketingSolution: "Short-form video creative, community social marketing, and subscription growth.",
    recommendedStack: ["3D Packaging", "D2C Store", "Social Creative"],
    accentColor: "#2563FF",
  },
  {
    slug: "technology-businesses",
    name: "Technology Businesses",
    websiteConcept: "Developer-grade documentation portals, interactive architecture diagrams, and product tours.",
    marketingSolution: "Technical content marketing, high-intent search capture, and product-led growth.",
    recommendedStack: ["Next.js App Router", "Interactive 3D", "Content Engine"],
    accentColor: "#00D9FF",
  },
];
