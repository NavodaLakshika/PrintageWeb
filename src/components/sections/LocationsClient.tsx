"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Navigation,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StudioLocation {
  id: string;
  badge: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  mapQuery: string;
  services: string[];
}

const STUDIO_LOCATIONS: StudioLocation[] = [
  {
    id: "colombo-hq",
    badge: "HEADQUARTERS",
    name: "Colombo Flagship Studio & Press",
    city: "Colombo 03",
    address: "No. 42, Galle Road, Kollupitiya, Colombo 03, Sri Lanka",
    phone: "+94 77 123 4567",
    email: "colombo@printagedigital.com",
    hours: "Mon – Sat: 9:00 AM – 6:30 PM",
    mapQuery: "Kollupitiya,Colombo+03,Sri+Lanka",
    services: [
      "Full Brand Identity & Design Studio",
      "Offset, Foil Stamping & Spot UV Press",
      "3D Motion & Commercial Video Lab",
      "Walk-In Color Proofing & Paper Library",
    ],
  },
  {
    id: "kandy-hub",
    badge: "CENTRAL HUB",
    name: "Kandy Creative & Print Hub",
    city: "Kandy",
    address: "No. 118, Peradeniya Road, Kandy, Sri Lanka",
    phone: "+94 81 223 4567",
    email: "kandy@printagedigital.com",
    hours: "Mon – Sat: 9:00 AM – 6:00 PM",
    mapQuery: "Peradeniya+Road,Kandy,Sri+Lanka",
    services: [
      "Packaging Dielines & Mockup Consultations",
      "High-Speed Digital Print & Brochures",
      "Corporate Stationery & Signage",
      "Express Local Dispatch",
    ],
  },
  {
    id: "galle-center",
    badge: "SOUTHERN BRANCH",
    name: "Galle Southern Print Center",
    city: "Galle",
    address: "No. 24, Wakwella Road, Galle, Sri Lanka",
    phone: "+94 91 224 5678",
    email: "galle@printagedigital.com",
    hours: "Mon – Sat: 9:00 AM – 6:00 PM",
    mapQuery: "Wakwella+Road,Galle,Sri+Lanka",
    services: [
      "Hospitality & Boutique Brand Kits",
      "Large-Format Exhibition Graphics",
      "Custom Retail Labels & Boxes",
      "Same-Day Express Print Counter",
    ],
  },
  {
    id: "negombo-press",
    badge: "EXPORT PRESS",
    name: "Negombo Logistics & Export Press",
    city: "Negombo",
    address: "No. 88, Colombo Road, Negombo, Sri Lanka",
    phone: "+94 31 227 8910",
    email: "negombo@printagedigital.com",
    hours: "Mon – Sat: 8:30 AM – 6:30 PM",
    mapQuery: "Colombo+Road,Negombo,Sri+Lanka",
    services: [
      "Bulk Export Packaging Production",
      "Press-Check Vendor Quality Control",
      "Islandwide & International Courier Dispatch",
      "Dedicated Enterprise Account Desk",
    ],
  },
];

export function LocationsClient() {
  const [selectedId, setSelectedId] = useState<string>(STUDIO_LOCATIONS[0].id);
  const active =
    STUDIO_LOCATIONS.find((l) => l.id === selectedId) || STUDIO_LOCATIONS[0];

  const embedUrl = `https://www.google.com/maps?q=${active.mapQuery}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${active.mapQuery}`;

  return (
    <section className="relative bg-[#FAFDFB] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Interactive Branch Selector + Live Map Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Branch List (5 Cols) */}
          <div className="space-y-3.5 lg:col-span-5">
            {STUDIO_LOCATIONS.map((loc) => {
              const isSelected = loc.id === active.id;
              return (
                <motion.button
                  key={loc.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  onClick={() => setSelectedId(loc.id)}
                  className={cn(
                    "w-full rounded-[5px] border p-5 text-left transition-all duration-200",
                    isSelected
                      ? "border-[#118A36] border-l-[4px] bg-white shadow-[0_14px_34px_rgba(11,93,36,0.12)]"
                      : "border-slate-200 bg-white/80 hover:border-[#118A36]/45 hover:bg-white"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "rounded-[5px] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
                        isSelected
                          ? "bg-gradient-to-r from-[#0B5D24] via-[#118A36] to-[#7AC143] text-white"
                          : "bg-[#EBF7E3] text-[#118A36]"
                      )}
                    >
                      {loc.badge}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {loc.city}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-sans text-base font-extrabold text-[#0B2214]">
                    {loc.name}
                  </h3>
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#118A36]" />
                    <span>{loc.address}</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3 text-[#118A36]" />
                      {loc.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#7AC143]" />
                      {loc.hours}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* RIGHT: Active Location Live Map + Full Branch Details (7 Cols) */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            {/* Embedded Map Frame */}
            <div className="overflow-hidden rounded-[8px] border border-[#118A36]/25 bg-white shadow-[0_14px_36px_rgba(11,93,36,0.1)]">
              <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#118A36]">
                    Selected Location
                  </span>
                  <h2 className="font-sans text-base font-extrabold text-[#0B2214]">
                    {active.name}
                  </h2>
                </div>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#118A36] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B5D24]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Get Directions
                </a>
              </div>

              <div className="relative h-[320px] w-full bg-[#EBF7E3] sm:h-[360px]">
                <iframe
                  key={active.id}
                  title={`Map of ${active.name}`}
                  src={embedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
            </div>

            {/* Active Branch Capabilities & Direct Contact Card */}
            <div className="rounded-[8px] border border-[#118A36]/20 bg-white p-6 shadow-sm">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#118A36]">
                    Available at This Branch
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {active.services.map((svc) => (
                      <li
                        key={svc}
                        className="flex items-start gap-2 text-xs font-medium text-[#1D2B4F]"
                      >
                        <svg
                          viewBox="0 0 10 10"
                          className="mt-1 h-2 w-2 shrink-0 fill-[#118A36]"
                          aria-hidden="true"
                        >
                          <polygon points="2,1 9,5 2,9" />
                        </svg>
                        <span>{svc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between border-t border-slate-100 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <div className="space-y-2.5 text-xs">
                    <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#118A36]">
                      Branch Contact
                    </h3>
                    <p className="flex items-center gap-2 font-bold text-[#0B2214]">
                      <Phone className="h-3.5 w-3.5 text-[#118A36]" />
                      <a href={`tel:${active.phone.replace(/\s+/g, "")}`}>
                        {active.phone}
                      </a>
                    </p>
                    <p className="flex items-center gap-2 font-semibold text-slate-600">
                      <Mail className="h-3.5 w-3.5 text-[#118A36]" />
                      <a href={`mailto:${active.email}`}>{active.email}</a>
                    </p>
                    <p className="flex items-center gap-2 text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-[#7AC143]" />
                      {active.hours}
                    </p>
                  </div>

                  <Link
                    href="/contact"
                    className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-[5px] border border-[#118A36] bg-[#EBF7E3] px-4 py-2 text-xs font-extrabold text-[#118A36] transition hover:bg-[#118A36] hover:text-white"
                  >
                    Book a Branch Visit
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

