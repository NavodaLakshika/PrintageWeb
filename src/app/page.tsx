import React from "react";
import { getHomePageData } from "@/lib/data";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { MarqueeStrip } from "@/components/sections/MarqueeStrip";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { VideoShowcaseSection } from "@/components/sections/VideoShowcaseSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";
import { PromoModal } from "@/components/ui/PromoModal";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const {
    categories,
    projects,
    totalProjects,
    services,
    totalServices,
    testimonials,
    activePromotion,
    videos,
    totalVideos,
  } = await getHomePageData();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <PromoModal promo={activePromotion} />
      <Navbar />
      <HeroSection projects={projects} services={services} />
      <MarqueeStrip />
      <PortfolioSection
        categories={categories}
        projects={projects}
        totalProjects={totalProjects}
      />
      <ServicesSection services={services} totalServices={totalServices} />
      <VideoShowcaseSection videos={videos} totalVideos={totalVideos} />
      <ProcessSection />
      <TestimonialsSection testimonials={testimonials} />
      <Footer />
      <ChatWidget />
    </main>
  );
}

