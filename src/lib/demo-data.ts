import type {
  CategoryDTO,
  ProjectDTO,
  ServiceDTO,
  TestimonialDTO,
  PromotionDTO,
  VideoReelDTO,
} from "./data";

export interface DemoAdminAccount {
  id: number;
  email: string;
  password: string;
  name: string;
  role: string;
}

export interface DemoInquiryDTO {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  serviceType: string;
  budget: string;
  timeline: string;
  message: string;
  status: string;
  createdAt: string;
}

/**
 * Returns false immediately when DATABASE_URL is missing or DEMO_MODE is enabled,
 * avoiding any MySQL connection wait time on frontend-only deployments (e.g. Vercel).
 */
export function shouldQueryDb(): boolean {
  if (process.env.DEMO_MODE === "true") return false;
  const url = (process.env.DATABASE_URL || "").trim();
  if (!url) return false;
  // On Vercel/cloud hosting, localhost MySQL is unreachable — serve demo data immediately
  if (
    process.env.VERCEL === "1" &&
    (url.includes("localhost") || url.includes("127.0.0.1"))
  ) {
    return false;
  }
  return true;
}

/**
 * Races a Prisma query against a short timeout so an unreachable DB never stalls page loads.
 */
export async function withDbTimeout<T>(promise: Promise<T>, ms = 1800): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("DB_TIMEOUT")), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const DEMO_ADMIN_ACCOUNTS: DemoAdminAccount[] = [
  {
    id: 1,
    email: process.env.ADMIN_EMAIL || "admin@printage.studio",
    password: process.env.ADMIN_PASSWORD || "Printage@2026",
    name: "Printage Creative Director",
    role: "ADMIN",
  },
  {
    id: 2,
    email: "demo@printage.studio",
    password: "demo1234",
    name: "Printage Demo Admin",
    role: "ADMIN",
  },
];

export const DEMO_CATEGORIES: CategoryDTO[] = [
  { id: 1, name: "Brand Identity", slug: "brand-identity", accentColor: "#118A36" },
  { id: 2, name: "Print & Packaging", slug: "print-packaging", accentColor: "#7AC143" },
  { id: 3, name: "Motion & 3D", slug: "motion-3d", accentColor: "#22C55E" },
  { id: 4, name: "Social & Campaigns", slug: "social-campaigns", accentColor: "#34D399" },
];

export const DEMO_PROJECTS: ProjectDTO[] = [
  {
    id: 1,
    title: "Sigiriya Heritage Campaign",
    slug: "sigiriya-heritage-campaign",
    client: "Visit Sri Lanka Tourism",
    year: "2026",
    tagline: "Iconic Lion Rock sunrise visual identity & collector print series",
    description:
      "A landmark Sri Lankan heritage print and digital campaign celebrating Sigiriya Lion Rock at golden sunrise, featuring museum-grade posters, luxury travel brochures, and billboard art direction.",
    deliverables: [
      "Collector Poster Series",
      "Luxury Travel Lookbook",
      "Large-Format Billboards",
      "Social Campaign Kit",
    ],
    coverImage: "/demo/sigiriya.jpg",
    accentFrom: "#118A36",
    accentTo: "#7AC143",
    featured: true,
    category: DEMO_CATEGORIES[0],
  },
  {
    id: 2,
    title: "Ella Nine Arch Express",
    slug: "ella-nine-arch-express",
    client: "Ceylon Hill Country Rail",
    year: "2026",
    tagline: "Scenic hill-country rail branding, tickets & editorial print",
    description:
      "Vibrant destination branding inspired by Ella's famous Nine Arch Bridge and emerald tea valleys, spanning commemorative foil-stamped rail passes, souvenir packaging, and digital storytelling.",
    deliverables: [
      "Destination Brand System",
      "Foil-Stamped Rail Passes",
      "Souvenir Box Packaging",
      "Editorial Map Design",
    ],
    coverImage: "/demo/nine-arch.jpg",
    accentFrom: "#0B5D24",
    accentTo: "#22C55E",
    featured: true,
    category: DEMO_CATEGORIES[1],
  },
  {
    id: 3,
    title: "Minneriya Wild Elephants",
    slug: "minneriya-wild-elephants",
    client: "Ceylon Wildlife Conservation",
    year: "2026",
    tagline: "Sri Lankan elephant sanctuary campaign & eco-packaging suite",
    description:
      "Warm golden-hour wildlife photography paired with bold conservation typography for Sri Lanka's iconic elephant herds, including recycled-paper field guides, merchandise, and awareness reels.",
    deliverables: [
      "Conservation Brand Identity",
      "Eco-Friendly Field Guides",
      "Exhibition Banners",
      "Digital Awareness Campaign",
    ],
    coverImage: "/demo/elephants.jpg",
    accentFrom: "#15803D",
    accentTo: "#7AC143",
    featured: true,
    category: DEMO_CATEGORIES[3],
  },
  {
    id: 4,
    title: "Galle Fort Coastal Edition",
    slug: "galle-fort-coastal-edition",
    client: "Southern Coast Resorts",
    year: "2026",
    tagline: "Boutique hospitality print suite & tropical visual direction",
    description:
      "Sun-drenched coastal identity inspired by Galle Fort Lighthouse and the Indian Ocean, crafted for boutique hotels with tactile linen menus, keycard sleeves, and welcome kits.",
    deliverables: [
      "Hospitality Brand Bible",
      "Linen Menu & Room Print",
      "Custom Signage System",
      "Social Launch Visuals",
    ],
    coverImage: "/demo/galle-fort.jpg",
    accentFrom: "#118A36",
    accentTo: "#34D399",
    featured: true,
    category: DEMO_CATEGORIES[0],
  },
  {
    id: 5,
    title: "Nuwara Eliya Pure Ceylon Tea",
    slug: "nuwara-eliya-pure-ceylon-tea",
    client: "Highland Estate Teas",
    year: "2026",
    tagline: "Luxury export tea tin packaging with embossed gold foil",
    description:
      "Premium single-origin Ceylon tea packaging inspired by misty Nuwara Eliya estates, featuring custom botanical illustrations, spot-UV matte tins, and retail shelf displays.",
    deliverables: [
      "Luxury Tin Packaging",
      "3D Product Mockups",
      "Gold Foil Print Specs",
      "Export Retail Displays",
    ],
    coverImage: "/demo/ceylon-tea.jpg",
    accentFrom: "#0B5D24",
    accentTo: "#7AC143",
    featured: false,
    category: DEMO_CATEGORIES[1],
  },
  {
    id: 6,
    title: "Colombo Lotus Night Show",
    slug: "colombo-lotus-night-show",
    client: "Colombo City Events",
    year: "2026",
    tagline: "3D architectural projection visuals & city festival branding",
    description:
      "High-energy twilight identity and 3D LED stage visuals inspired by Colombo's Lotus Tower and modern skyline, built for live concerts, outdoor screens, and social promo reels.",
    deliverables: [
      "3D Stage Motion Visuals",
      "Event Poster Series",
      "VIP Pass & Lanyards",
      "Social Countdown Reels",
    ],
    coverImage: "/demo/colombo-lotus.jpg",
    accentFrom: "#118A36",
    accentTo: "#22C55E",
    featured: false,
    category: DEMO_CATEGORIES[2],
  },
];

export const DEMO_SERVICES: ServiceDTO[] = [
  {
    id: 1,
    title: "Brand Identity Systems",
    slug: "brand-identity-systems",
    subtitle: "Unforgettable visual worlds",
    description:
      "From iconic logos to complete brand bibles, typography hierarchies, and color architectures built to command attention.",
    priceFrom: "$1,490",
    turnaround: "2–3 Weeks",
    features: [
      "Primary & Responsive Logo Suite",
      "Color, Typography & Grid System",
      "Brand Guidelines Book (PDF + Web)",
      "Business Cards & Stationery Ready-to-Print",
    ],
    iconName: "Palette",
    gradient: "from-[#118A36] via-[#1FA34A] to-[#7AC143]",
  },
  {
    id: 2,
    title: "Print & Packaging Design",
    slug: "print-packaging-design",
    subtitle: "Tactile, shelf-dominating craft",
    description:
      "Print-ready dielines, foil stamping, UV spot gloss, boxes, labels, magazines, and large-format exhibition graphics.",
    priceFrom: "$890",
    turnaround: "1–2 Weeks",
    features: [
      "CMYK & Pantone Print-Ready Dielines",
      "Photorealistic 3D Packaging Mockups",
      "Specialty Finishes (Foil, Emboss, Spot UV)",
      "Press-Check Vendor Support",
    ],
    iconName: "Layers",
    gradient: "from-[#0B5D24] via-[#118A36] to-[#34D399]",
  },
  {
    id: 3,
    title: "Motion Graphics & 3D",
    slug: "motion-graphics-3d",
    subtitle: "Design that moves people",
    description:
      "Kinetic logo reveals, 3D product renders, animated social reels, and interactive visual assets for modern digital brands.",
    priceFrom: "$1,190",
    turnaround: "1–3 Weeks",
    features: [
      "Custom 3D Product Visualizations",
      "Animated Logo & Intro Bumpers",
      "High-Retention Social Motion Packs",
      "4K ProRes & Web-Optimized Exports",
    ],
    iconName: "Sparkles",
    gradient: "from-[#7AC143] via-[#22C55E] to-[#118A36]",
  },
  {
    id: 4,
    title: "Social & Campaign Kits",
    slug: "social-campaign-kits",
    subtitle: "Scroll-stopping creative",
    description:
      "Cohesive launch campaigns, ad creatives, carousel templates, and bold editorial visuals tailored for maximum conversion.",
    priceFrom: "$690",
    turnaround: "5–7 Days",
    features: [
      "20+ Custom Campaign Visuals",
      "Editable Figma / Canva Master Templates",
      "Paid Ad Creative Variations",
      "Art Direction & Copy Pairing",
    ],
    iconName: "Rocket",
    gradient: "from-[#15803D] via-[#22C55E] to-[#A3E635]",
  },
  {
    id: 5,
    title: "Event & Large-Format Print",
    slug: "event-large-format-print",
    subtitle: "Billboards, booths & stage craft",
    description:
      "High-impact outdoor hoardings, exhibition stall backdrops, roll-up banners, and wayfinding graphics built to scale crisply.",
    priceFrom: "$540",
    turnaround: "3–5 Days",
    features: [
      "Billboard & Hoarding Print Masters",
      "Exhibition Booth & Backdrop Layouts",
      "Roll-Up Banners, Flags & Standees",
      "Color-Calibrated Large-Format PDFs",
    ],
    iconName: "Layers",
    gradient: "from-[#0B5D24] via-[#15803D] to-[#7AC143]",
  },
  {
    id: 6,
    title: "Corporate Stationery Suite",
    slug: "corporate-stationery-suite",
    subtitle: "Executive print essentials",
    description:
      "Cohesive tactile business cards, letterheads, presentation folders, ID lanyards, and branded envelopes ready for offset press.",
    priceFrom: "$390",
    turnaround: "4–6 Days",
    features: [
      "Double-Sided Foil / Emboss Business Cards",
      "Letterheads, Envelopes & Invoice Templates",
      "Presentation Folder & Pocket Dieline",
      "Print-Ready CMYK + Bleed Export Pack",
    ],
    iconName: "Palette",
    gradient: "from-[#118A36] via-[#22C55E] to-[#34D399]",
  },
  {
    id: 7,
    title: "3D Product Packshots",
    slug: "3d-product-packshots",
    subtitle: "Photorealistic studio renders",
    description:
      "Ultra-crisp 3D renders of bottles, tea tins, cosmetic boxes, and retail hardware for e-commerce stores and launch billboards.",
    priceFrom: "$790",
    turnaround: "1 Week",
    features: [
      "6 Photorealistic 4K Product Angles",
      "Custom Studio Lighting & Reflections",
      "Transparent PNG + Lifestyle Hero Scenes",
      "360° Turntable Spin Video Option",
    ],
    iconName: "Sparkles",
    gradient: "from-[#0E752C] via-[#118A36] to-[#7AC143]",
  },
  {
    id: 8,
    title: "Monthly Studio Retainer",
    slug: "monthly-studio-retainer",
    subtitle: "Your dedicated design team",
    description:
      "Ongoing monthly graphic design, social reels, print updates, and priority turnaround for fast-growing Sri Lankan and global brands.",
    priceFrom: "$1,890/mo",
    turnaround: "48h Priority",
    features: [
      "Unlimited Design Queue & Revisions",
      "Monthly Social Posts & Motion Reels",
      "Print & Packaging Updates Included",
      "Dedicated Creative Director Slack / WhatsApp",
    ],
    iconName: "Rocket",
    gradient: "from-[#064018] via-[#118A36] to-[#7AC143]",
  },
];

export const DEMO_VIDEOS: VideoReelDTO[] = [
  {
    id: 1,
    title: "Sigiriya & Ceylon Heritage Reel",
    subtitle: "BRAND FILM & MOTION",
    client: "Visit Sri Lanka Tourism",
    duration: "01:45",
    posterUrl: "/demo/sigiriya.jpg",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    description:
      "Cinematic 3D typography and golden-hour motion showcase crafted for Sri Lanka's signature heritage campaign.",
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Ella Nine Arch Journey Spot",
    subtitle: "DESTINATION COMMERCIAL",
    client: "Ceylon Hill Country Rail",
    duration: "01:12",
    posterUrl: "/demo/nine-arch.jpg",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    description:
      "Dynamic travel promo combining lush hill-country visuals, animated route maps, and bold sound design.",
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Wild Elephants Conservation Film",
    subtitle: "WILDLIFE STORYTELLING",
    client: "Ceylon Wildlife Conservation",
    duration: "02:20",
    posterUrl: "/demo/elephants.jpg",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    description:
      "Heartfelt wildlife awareness reel and kinetic title sequence created for national park conservation events.",
    sortOrder: 3,
  },
  {
    id: 4,
    title: "Colombo Lotus 3D Stage Visuals",
    subtitle: "3D LED MOTION",
    client: "Colombo City Events",
    duration: "00:58",
    posterUrl: "/demo/colombo-lotus.jpg",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    description:
      "High-voltage 4K 60fps LED stage visuals and twilight brand bumpers synced to live festival audio.",
    sortOrder: 4,
  },
];

export const DEMO_PROMOTIONS: PromotionDTO[] = [
  {
    id: 1,
    title: "Launch Your Brand With Printage",
    badge: "LIMITED STUDIO OFFER",
    discountText: "25% OFF",
    description:
      "Get 25% off your complete Brand Identity, Custom Packaging, or 3D Motion Reel package this month.",
    promoCode: "PRINTAGE25",
    imageUrl: "/demo/sigiriya.jpg",
    ctaLabel: "Claim 25% Offer",
    ctaHref: "#contact",
    active: true,
  },
  {
    id: 2,
    title: "Ceylon Export Packaging Bundle",
    badge: "SEASONAL DEAL",
    discountText: "FREE 3D MOCKUPS",
    description:
      "Order any custom tea, spice, or retail box design and receive photorealistic 3D product mockups free.",
    promoCode: "PACK3D",
    imageUrl: "/demo/ceylon-tea.jpg",
    ctaLabel: "Explore Packages",
    ctaHref: "/packages",
    active: false,
  },
];

export const DEMO_TESTIMONIALS: (TestimonialDTO & { featured: boolean })[] = [
  {
    id: 1,
    clientName: "Kavindu Perera",
    role: "Creative Producer",
    company: "Visit Sri Lanka Campaigns",
    quote:
      "Printage turned our Sigiriya and Ella destination showcase into a visual masterpiece. The print quality and motion reels exceeded every expectation.",
    rating: 5,
    avatarBg: "from-[#118A36] to-[#7AC143]",
    featured: true,
  },
  {
    id: 2,
    clientName: "Nadeesha Fernando",
    role: "Brand Director",
    company: "Highland Estate Teas",
    quote:
      "Our gold-foil Ceylon tea tins and 3D product mockups doubled retail shelf pick-up in the very first month. Fast, friendly, and detail-obsessed.",
    rating: 5,
    avatarBg: "from-[#0B5D24] to-[#22C55E]",
    featured: true,
  },
  {
    id: 3,
    clientName: "Daniel Brooks",
    role: "VP of Brand",
    company: "Southern Coast Resorts",
    quote:
      "Rarely do you find a studio that masters both cutting-edge 3D motion and razor-sharp print production specs. Pure high-class craft.",
    rating: 5,
    avatarBg: "from-[#7AC143] to-[#118A36]",
    featured: true,
  },
  {
    id: 4,
    clientName: "Dilshan Jayawardena",
    role: "Founder & CEO",
    company: "Ceylon Botanicals",
    quote:
      "From logo design to full export packaging dielines, Printage delivered on time with zero print-press issues. Highly recommended!",
    rating: 5,
    avatarBg: "from-[#15803D] to-[#7AC143]",
    featured: true,
  },
  {
    id: 5,
    clientName: "Tharushi Wickramasinghe",
    role: "Marketing Manager",
    company: "Ella Scenic Suites",
    quote:
      "Our resort brochures, signage, and promotional video reel captured the magic of Nine Arch Bridge perfectly. Direct bookings jumped immediately.",
    rating: 5,
    avatarBg: "from-[#118A36] to-[#22C55E]",
    featured: true,
  },
  {
    id: 6,
    clientName: "Roshan De Silva",
    role: "Operations Director",
    company: "Colombo Live Events",
    quote:
      "The 3D LED stage visuals and event branding Printage built for our Colombo showcase stole the night. Fast turnaround and super responsive team.",
    rating: 5,
    avatarBg: "from-[#0B5D24] to-[#7AC143]",
    featured: true,
  },
];

export const DEMO_INQUIRIES: DemoInquiryDTO[] = [
  {
    id: 1,
    name: "Dilshan Jayawardena",
    email: "dilshan@ceylonbotanicals.lk",
    phone: "+94 77 451 2290",
    company: "Ceylon Botanicals",
    serviceType: "Print & Packaging Design",
    budget: "$1,000 – $2,500",
    timeline: "2–3 Weeks",
    message:
      "Looking for eco-friendly luxury tea box packaging with gold foil stamping and 3D product renders for our export launch.",
    status: "NEW",
    createdAt: "2026-12-10T09:30:00.000Z",
  },
  {
    id: 2,
    name: "Sarah Al-Mansoor",
    email: "sarah@novatech.io",
    phone: "+971 50 812 4410",
    company: "NovaTech Labs",
    serviceType: "Brand Identity Systems",
    budget: "$2,500+",
    timeline: "1 Month",
    message:
      "We need a complete brand identity refresh, pitch deck templates, and a 60-second 3D motion launch reel.",
    status: "IN_PROGRESS",
    createdAt: "2026-12-08T14:15:00.000Z",
  },
];
