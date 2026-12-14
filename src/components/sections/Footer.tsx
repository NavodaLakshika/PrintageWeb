import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#118A36]/15 bg-white py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-500">
              Vibrant graphic design, brand systems, 3D motion, and tactile print craft —
              built with Next.js, Tailwind CSS, MySQL & Docker.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-600">
            <Link href="/" className="hover:text-[#118A36] transition-colors">
              Home
            </Link>
            <Link href="/about" className="hover:text-[#118A36] transition-colors">
              About Us
            </Link>
            <Link href="/packages" className="hover:text-[#118A36] transition-colors">
              Packages
            </Link>
            <Link href="/locations" className="hover:text-[#118A36] transition-colors">
              Locations
            </Link>
            <Link href="/contact" className="hover:text-[#118A36] transition-colors">
              Contact Us
            </Link>
            <Link href="/login" className="text-[#118A36] hover:text-[#0B5D24] font-bold">
              Admin CMS
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Printage®. All rights reserved.</p>
          <p>Crafted for cPanel & Docker Deployment</p>
        </div>
      </div>
    </footer>
  );
}
