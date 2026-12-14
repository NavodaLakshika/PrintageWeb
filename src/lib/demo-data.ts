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
    title: "Chroma Pulse Energy",
    slug: "chroma-pulse-energy",
    client: "Pulse Beverage Co.",
    year: "2026",
    tagline: "Holographic aluminum can packaging & launch identity",
    description:
      "A high-voltage packaging system featuring neon foil gradients, custom kinetic typography, and retail display stands engineered to own every shelf.",
    deliverables: [
      "3D Can Packaging",
      "Holographic Foil Print Specs",
      "Launch Motion Teaser",
      "Brand Guidelines",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    accentFrom: "#118A36",
    accentTo: "#7AC143",
    featured: true,
    category: DEMO_CATEGORIES[1],
  },
  {
    id: 2,
    title: "Nebula Audio Labs",
    slug: "nebula-audio-labs",
    client: "Nebula Acoustics",
    year: "2026",
    tagline: "Reimagining spatial sound through vibrant visual identity",
    description:
      "Complete visual rebrand for an audiophile hardware startup, blending iridescent glassmorphism, modular grid systems, and embossed luxury unboxing.",
    deliverables: [
      "Logo & Mark System",
      "Luxury Box Packaging",
      "Web Art Direction",
      "Merchandise Suite",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80",
    accentFrom: "#0B5D24",
    accentTo: "#22C55E",
    featured: true,
    category: DEMO_CATEGORIES[0],
  },
  {
    id: 3,
    title: "Solstice Music Festival",
    slug: "solstice-music-festival",
    client: "Solstice Live",
    year: "2026",
    tagline: "Kinetic posters, stage visuals & festival wayfinding",
    description:
      "An electric festival identity spanning 40-foot LED stage backdrops, holographic wristbands, and bold typographic posters across 3 cities.",
    deliverables: [
      "Poster Series",
      "Stage Motion Visuals",
      "VIP Wristbands & Passes",
      "Social Countdown Kit",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&q=80",
    accentFrom: "#118A36",
    accentTo: "#34D399",
    featured: true,
    category: DEMO_CATEGORIES[2],
  },
  {
    id: 4,
    title: "Kinetix Streetwear Drop",
    slug: "kinetix-streetwear-drop",
    client: "Kinetix Apparel",
    year: "2026",
    tagline: "High-impact social campaign & woven lookbook print",
    description:
      "A maximalist seasonal campaign combining bold typography, chrome 3D renders, and a limited-edition 80-page risograph lookbook.",
    deliverables: [
      "Social Ad Suite",
      "Risograph Lookbook",
      "Hangtags & Labels",
      "Influencer Press Kit",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1200&q=80",
    accentFrom: "#15803D",
    accentTo: "#7AC143",
    featured: true,
    category: DEMO_CATEGORIES[3],
  },
  {
    id: 5,
    title: "Velvet Roast Coffee",
    slug: "velvet-roast-coffee",
    client: "Velvet Roasters",
    year: "2025",
    tagline: "Tactile matte bags with ultraviolet spot-gloss artwork",
    description:
      "Artisanal specialty coffee packaging designed with bold color-coded roast profiles, custom illustrations, and eco-friendly metallic inks.",
    deliverables: [
      "Packaging Architecture",
      "Custom Illustrations",
      "Cafe Menu System",
      "Cup & Sleeve Print",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=1200&q=80",
    accentFrom: "#0B5D24",
    accentTo: "#7AC143",
    featured: false,
    category: DEMO_CATEGORIES[1],
  },
  {
    id: 6,
    title: "Prism Fintech Identity",
    slug: "prism-fintech-identity",
    client: "Prism Pay",
    year: "2026",
    tagline: "Next-gen metallic card design & glassmorphic brand world",
    description:
      "Transforming finance from sterile to iconic with laser-etched titanium cards, dynamic gradient tokens, and crisp icon language.",
    deliverables: [
      "Brand Strategy",
      "Card Hardware Design",
      "3D Icon Library",
      "Pitch Deck Design",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=1200&q=80",
    accentFrom: "#118A36",
    accentTo: "#22C55E",
    featured: false,
    category: DEMO_CATEGORIES[0],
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
];

export const DEMO_VIDEOS: VideoReelDTO[] = [
  {
    id: 1,
    title: "Printage 3D Brand Reel",
    subtitle: "MOTION & PACKAGING",
    client: "Printage Studio",
    duration: "01:45",
    posterUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    description:
      "High-impact 3D product animation and kinetic typography reel crafted for modern brand launches.",
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Nebula Sound Launch Film",
    subtitle: "BRAND COMMERCIAL",
    client: "Nebula Acoustics",
    duration: "01:12",
    posterUrl:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1000&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    description:
      "Spatial sound commercial combining studio cinematography, motion graphics, and bold sound design.",
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Solstice Live Stage Visuals",
    subtitle: "3D LED MOTION",
    client: "Solstice Live",
    duration: "02:20",
    posterUrl:
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    description:
      "40-foot festival stage LED visuals and animated artist bumpers synchronized to live audio.",
    sortOrder: 3,
  },
  {
    id: 4,
    title: "Chroma Can Unboxing Spot",
    subtitle: "PRODUCT REEL",
    client: "Pulse Beverage Co.",
    duration: "00:58",
    posterUrl:
      "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1000&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    description:
      "Fast-paced social launch spot showcasing holographic aluminum can packaging in 4K 60fps.",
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
    imageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80",
    ctaLabel: "Claim 25% Offer",
    ctaHref: "#contact",
    active: true,
  },
  {
    id: 2,
    title: "Bulk Packaging & Print Bundle",
    badge: "SEASONAL DEAL",
    discountText: "FREE 3D MOCKUPS",
    description:
      "Order any custom box or label print run and receive photorealistic 3D product mockups free of charge.",
    promoCode: "PACK3D",
    imageUrl:
      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=1000&q=80",
    ctaLabel: "Explore Packages",
    ctaHref: "/packages",
    active: false,
  },
];

export const DEMO_TESTIMONIALS: (TestimonialDTO & { featured: boolean })[] = [
  {
    id: 1,
    clientName: "Maya Lin",
    role: "Founder & CEO",
    company: "Pulse Beverage Co.",
    quote:
      "Printage turned our beverage launch into a visual phenomenon. Retail buyers literally stopped mid-aisle to photograph our cans.",
    rating: 5,
    avatarBg: "from-[#118A36] to-[#7AC143]",
    featured: true,
  },
  {
    id: 2,
    clientName: "Daniel Brooks",
    role: "VP of Brand",
    company: "Nebula Acoustics",
    quote:
      "Rarely do you find a studio that masters both cutting-edge 3D motion and razor-sharp print production specs. Pure high-class craft.",
    rating: 5,
    avatarBg: "from-[#0B5D24] to-[#22C55E]",
    featured: true,
  },
  {
    id: 3,
    clientName: "Kavindu Perera",
    role: "Creative Producer",
    company: "Solstice Live",
    quote:
      "Their festival posters and stage visuals gave Solstice an unmistakable identity. Ticket sellout happened 3 weeks ahead of target.",
    rating: 5,
    avatarBg: "from-[#7AC143] to-[#118A36]",
    featured: true,
  },
  {
    id: 4,
    clientName: "Nadeesha Fernando",
    role: "Marketing Lead",
    company: "Velvet Roasters",
    quote:
      "Our matte coffee bags with spot-UV accents doubled our retail shelf pick-up in the very first month. Fast, friendly, and detail-obsessed.",
    rating: 5,
    avatarBg: "from-[#15803D] to-[#7AC143]",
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
