import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/sections/Navbar";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/sections/Footer";
import { ChatWidget } from "@/components/ui/ChatWidget";

export const metadata = {
  title: "Contact Us | Printage DIGITAL",
  description:
    "Get in touch with Printage DIGITAL for graphic design, branding, 3D motion, and high-precision print production.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#FAFDFB] text-[#0B2214]">
      <Navbar />

      {/* Crisp Printage Contact Header + Quick Channels */}
      <section className="border-b border-[#118A36]/12 bg-white pb-12 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF7E3] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#118A36]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7AC143]" />
            Contact Printage DIGITAL
          </div>
          <h1 className="mt-3 font-sans text-4xl font-black tracking-tight text-[#0B2214] sm:text-5xl">
            Let&rsquo;s Start Your{" "}
            <span className="text-[#118A36]">Next Project</span>
          </h1>
          <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
            Reach out directly by phone, email, or submit your project brief
            below. Our creative directors respond within 24 hours.
          </p>

          {/* 3 Quick Contact Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <a
              href="tel:+94771234567"
              className="group rounded-[5px] border border-[#118A36]/20 border-l-[3.5px] border-l-[#118A36] bg-[#FAFDFB] p-5 transition hover:bg-white hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#118A36]">
                  Call / WhatsApp
                </span>
                <Phone className="h-4 w-4 text-[#118A36]" />
              </div>
              <div className="mt-2 font-sans text-base font-extrabold text-[#0B2214] group-hover:text-[#118A36]">
                +94 77 123 4567
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5 text-[#7AC143]" />
                Mon – Sat, 9:00 AM – 6:30 PM
              </p>
            </a>

            <a
              href="mailto:hello@printagedigital.com"
              className="group rounded-[5px] border border-[#118A36]/20 border-l-[3.5px] border-l-[#118A36] bg-[#FAFDFB] p-5 transition hover:bg-white hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#118A36]">
                  Studio Email
                </span>
                <Mail className="h-4 w-4 text-[#118A36]" />
              </div>
              <div className="mt-2 font-sans text-base font-extrabold text-[#0B2214] group-hover:text-[#118A36]">
                hello@printagedigital.com
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Quotes, artwork files &amp; brand inquiries
              </p>
            </a>

            <Link
              href="/locations"
              className="group rounded-[5px] border border-[#118A36]/20 border-l-[3.5px] border-l-[#118A36] bg-[#FAFDFB] p-5 transition hover:bg-white hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#118A36]">
                  Studio Locations
                </span>
                <MapPin className="h-4 w-4 text-[#118A36]" />
              </div>
              <div className="mt-2 flex items-center gap-1 font-sans text-base font-extrabold text-[#0B2214] group-hover:text-[#118A36]">
                4 Branches Islandwide
                <ArrowUpRight className="h-4 w-4" />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Colombo • Kandy • Galle • Negombo
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Live MySQL-Backed Project Inquiry Form */}
      <ContactSection />

      <Footer />
      <ChatWidget />
    </main>
  );
}

