import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Printage MySQL database...");

  // 1. Seed default Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@printage.studio";
  const adminPassword = process.env.ADMIN_PASSWORD || "Printage@2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Printage Creative Director",
      passwordHash,
      role: "ADMIN",
    },
  });

  // 2. Seed Categories
  const categoryData = [
    { name: "Brand Identity", slug: "brand-identity", accentColor: "#118A36" },
    { name: "Print & Packaging", slug: "print-packaging", accentColor: "#7AC143" },
    { name: "Motion & 3D", slug: "motion-3d", accentColor: "#22C55E" },
    { name: "Social & Campaigns", slug: "social-campaigns", accentColor: "#34D399" },
  ];

  const categories: Record<string, number> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, accentColor: cat.accentColor },
      create: cat,
    });
    categories[cat.slug] = created.id;
  }

  // 3. Seed Projects
  const projects = [
    {
      title: "Chroma Pulse Energy",
      slug: "chroma-pulse-energy",
      client: "Pulse Beverage Co.",
      year: "2026",
      tagline: "Holographic aluminum can packaging & launch identity",
      description:
        "A high-voltage packaging system featuring neon foil gradients, custom kinetic typography, and retail display stands engineered to own every shelf.",
      deliverables: JSON.stringify([
        "3D Can Packaging",
        "Holographic Foil Print Specs",
        "Launch Motion Teaser",
        "Brand Guidelines",
      ]),
      coverImage:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      accentFrom: "#FF2E93",
      accentTo: "#7C3AED",
      featured: true,
      categoryId: categories["print-packaging"],
    },
    {
      title: "Nebula Audio Labs",
      slug: "nebula-audio-labs",
      client: "Nebula Acoustics",
      year: "2026",
      tagline: "Reimagining spatial sound through vibrant visual identity",
      description:
        "Complete visual rebrand for an audiophile hardware startup, blending iridescent glassmorphism, modular grid systems, and embossed luxury unboxing.",
      deliverables: JSON.stringify([
        "Logo & Mark System",
        "Luxury Box Packaging",
        "Web Art Direction",
        "Merchandise Suite",
      ]),
      coverImage:
        "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80",
      accentFrom: "#00F0FF",
      accentTo: "#7C3AED",
      featured: true,
      categoryId: categories["brand-identity"],
    },
    {
      title: "Solstice Music Festival",
      slug: "solstice-music-festival",
      client: "Solstice Live",
      year: "2026",
      tagline: "Kinetic posters, stage visuals & festival wayfinding",
      description:
        "An electric festival identity spanning 40-foot LED stage backdrops, holographic wristbands, and bold typographic posters across 3 cities.",
      deliverables: JSON.stringify([
        "Poster Series",
        "Stage Motion Visuals",
        "VIP Wristbands & Passes",
        "Social Countdown Kit",
      ]),
      coverImage:
        "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&q=80",
      accentFrom: "#FFB800",
      accentTo: "#FF2E93",
      featured: true,
      categoryId: categories["motion-3d"],
    },
    {
      title: "Kinetix Streetwear Drop",
      slug: "kinetix-streetwear-drop",
      client: "Kinetix Apparel",
      year: "2025",
      tagline: "High-impact social campaign & woven lookbook print",
      description:
        "A maximalist seasonal campaign combining brutalist typography, chrome 3D renders, and a limited-edition 80-page risograph lookbook.",
      deliverables: JSON.stringify([
        "Social Ad Suite",
        "Risograph Lookbook",
        "Hangtags & Labels",
        "Influencer Press Kit",
      ]),
      coverImage:
        "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1200&q=80",
      accentFrom: "#EC4899",
      accentTo: "#06B6D4",
      featured: true,
      categoryId: categories["social-campaigns"],
    },
    {
      title: "Velvet Roast Coffee",
      slug: "velvet-roast-coffee",
      client: "Velvet Roasters",
      year: "2025",
      tagline: "Tactile matte bags with ultraviolet spot-gloss artwork",
      description:
        "Artisanal specialty coffee packaging designed with bold color-coded roast profiles, custom illustrations, and eco-friendly metallic inks.",
      deliverables: JSON.stringify([
        "Packaging Architecture",
        "Custom Illustrations",
        "Cafe Menu System",
        "Cup & Sleeve Print",
      ]),
      coverImage:
        "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=1200&q=80",
      accentFrom: "#8B5CF6",
      accentTo: "#F59E0B",
      featured: false,
      categoryId: categories["print-packaging"],
    },
    {
      title: "Prism Fintech Identity",
      slug: "prism-fintech-identity",
      client: "Prism Pay",
      year: "2026",
      tagline: "Next-gen metallic card design & glassmorphic brand world",
      description:
        "Transforming finance from sterile to iconic with laser-etched titanium cards, dynamic gradient tokens, and crisp icon language.",
      deliverables: JSON.stringify([
        "Brand Strategy",
        "Card Hardware Design",
        "3D Icon Library",
        "Pitch Deck Design",
      ]),
      coverImage:
        "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=1200&q=80",
      accentFrom: "#00F0FF",
      accentTo: "#FF2E93",
      featured: false,
      categoryId: categories["brand-identity"],
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {},
      create: project,
    });
  }

  // 4. Seed Services
  const services = [
    {
      title: "Brand Identity Systems",
      slug: "brand-identity-systems",
      subtitle: "Unforgettable visual worlds",
      description:
        "From iconic logos to complete brand bibles, typography hierarchies, and color architectures built to command attention.",
      priceFrom: "$1,490",
      turnaround: "2–3 Weeks",
      features: JSON.stringify([
        "Primary & Responsive Logo Suite",
        "Color, Typography & Grid System",
        "Brand Guidelines Book (PDF + Web)",
        "Business Cards & Stationery Ready-to-Print",
      ]),
      iconName: "Palette",
      gradient: "from-[#118A36] via-[#1FA34A] to-[#7AC143]",
      sortOrder: 1,
    },
    {
      title: "Print & Packaging Design",
      slug: "print-packaging-design",
      subtitle: "Tactile, shelf-dominating craft",
      description:
        "Print-ready dielines, foil stamping, UV spot gloss, boxes, labels, magazines, and large-format exhibition graphics.",
      priceFrom: "$890",
      turnaround: "1–2 Weeks",
      features: JSON.stringify([
        "CMYK & Pantone Print-Ready Dielines",
        "Photorealistic 3D Packaging Mockups",
        "Specialty Finishes (Foil, Emboss, Spot UV)",
        "Press-Check Vendor Support",
      ]),
      iconName: "Layers",
      gradient: "from-[#0B5D24] via-[#118A36] to-[#34D399]",
      sortOrder: 2,
    },
    {
      title: "Motion Graphics & 3D",
      slug: "motion-graphics-3d",
      subtitle: "Design that moves people",
      description:
        "Kinetic logo reveals, 3D product renders, animated social reels, and interactive visual assets for modern digital brands.",
      priceFrom: "$1,190",
      turnaround: "1–3 Weeks",
      features: JSON.stringify([
        "Custom 3D Product Visualizations",
        "Animated Logo & Intro Bumpers",
        "High-Retention Social Motion Packs",
        "4K ProRes & Web-Optimized Exports",
      ]),
      iconName: "Sparkles",
      gradient: "from-[#7AC143] via-[#22C55E] to-[#118A36]",
      sortOrder: 3,
    },
    {
      title: "Social & Campaign Kits",
      slug: "social-campaign-kits",
      subtitle: "Scroll-stopping creative",
      description:
        "Cohesive launch campaigns, ad creatives, carousel templates, and bold editorial visuals tailored for maximum conversion.",
      priceFrom: "$690",
      turnaround: "5–7 Days",
      features: JSON.stringify([
        "20+ Custom Campaign Visuals",
        "Editable Figma / Canva Master Templates",
        "Paid Ad Creative Variations",
        "Art Direction & Copy Pairing",
      ]),
      iconName: "Rocket",
      gradient: "from-[#15803D] via-[#22C55E] to-[#A3E635]",
      sortOrder: 4,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service,
    });
  }

  // 5. Seed Testimonials
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          clientName: "Maya Lin",
          role: "Founder & CEO",
          company: "Pulse Beverage Co.",
          quote:
            "Printage turned our beverage launch into a visual phenomenon. Retail buyers literally stopped mid-aisle to photograph our cans.",
          rating: 5,
          avatarBg: "from-[#118A36] to-[#7AC143]",
        },
        {
          clientName: "Daniel Brooks",
          role: "VP of Brand",
          company: "Nebula Acoustics",
          quote:
            "Rarely do you find a studio that masters both cutting-edge 3D motion and razor-sharp print production specs. Pure high-class craft.",
          rating: 5,
          avatarBg: "from-[#0B5D24] to-[#22C55E]",
        },
        {
          clientName: "Kavindu Perera",
          role: "Creative Producer",
          company: "Solstice Live",
          quote:
            "Their festival posters and stage visuals gave Solstice an unmistakable identity. Ticket sellout happened 3 weeks ahead of target.",
          rating: 5,
          avatarBg: "from-[#7AC143] to-[#118A36]",
        },
      ],
    });
  }

  // 6. Seed Default Homepage Offer Popup
  const existingPromos = await prisma.promotion.count();
  if (existingPromos === 0) {
    await prisma.promotion.create({
      data: {
        title: "Launch Your Brand With Printage",
        badge: "LIMITED STUDIO OFFER",
        discountText: "25% OFF",
        description:
          "Get 25% off your complete Brand Identity, Custom Packaging, or 3D Motion Reel package this month.",
        promoCode: "PRINTAGE25",
        ctaLabel: "Claim 25% Offer",
        ctaHref: "#contact",
        active: true,
      },
    });
  }

  // 7. Seed Starter Video Reels
  const existingVideos = await prisma.videoReel.count();
  if (existingVideos === 0) {
    await prisma.videoReel.createMany({
      data: [
        {
          title: "Printage 3D Brand Reel",
          subtitle: "MOTION & PACKAGING",
          client: "Printage Studio",
          duration: "01:45",
          posterUrl:
            "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80",
          videoUrl:
            "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          description:
            "High-impact 3D product animation and kinetic typography reel crafted for modern brand launches.",
          sortOrder: 1,
        },
        {
          title: "Nebula Sound Launch Film",
          subtitle: "BRAND COMMERCIAL",
          client: "Nebula Acoustics",
          duration: "01:12",
          posterUrl:
            "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1000&q=80",
          videoUrl:
            "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          description:
            "Spatial sound commercial combining studio cinematography, motion graphics, and bold sound design.",
          sortOrder: 2,
        },
        {
          title: "Solstice Live Stage Visuals",
          subtitle: "3D LED MOTION",
          client: "Solstice Live",
          duration: "02:20",
          posterUrl:
            "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=80",
          videoUrl:
            "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          description:
            "40-foot festival stage LED visuals and animated artist bumpers synchronized to live audio.",
          sortOrder: 3,
        },
        {
          title: "Chroma Can Unboxing Spot",
          subtitle: "PRODUCT REEL",
          client: "Pulse Beverage Co.",
          duration: "00:58",
          posterUrl:
            "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1000&q=80",
          videoUrl:
            "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          description:
            "Fast-paced social launch spot showcasing holographic aluminum can packaging in 4K 60fps.",
          sortOrder: 4,
        },
      ],
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

