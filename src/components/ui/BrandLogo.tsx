import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "white";
  asLink?: boolean;
}

export function BrandLogo({
  className,
  size = "md",
  variant = "default",
  asLink = true,
}: BrandLogoProps) {
  const sizes = {
    sm: "h-9 sm:h-10",
    md: "h-11 sm:h-12",
    lg: "h-14 sm:h-16",
  };

  const isWhite = variant === "white";
  const mainColor = isWhite ? "#FFFFFF" : "#118A36";
  const accentColor = isWhite ? "#D9F99D" : "#1D2B4F";
  const subColor = isWhite ? "#FFFFFF" : "#1D2B4F";

  const content = (
    <div
      className={cn(
        "inline-flex items-center transition-transform duration-300 hover:scale-[1.03]",
        className
      )}
    >
      <svg
        viewBox="0 0 360 92"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="printage DIGITAL"
        data-variant={variant}
        className={cn("brand-logo w-auto", sizes[size])}
      >
        {/* Main lowercase 'printage' wordmark (using dotless 'ı' so we place the exact square accent dot above it) */}
        <text
          x="2"
          y="63"
          fill={mainColor}
          className="brand-logo-wordmark"
          fontFamily="var(--font-plus-jakarta), 'Arial Black', system-ui, sans-serif"
          fontWeight="900"
          fontSize="68"
          letterSpacing="-3.2"
        >
          prıntage
        </text>

        {/* Signature square dot above the 'i' */}
        <rect
          x="91"
          y="7"
          width="14.5"
          height="11.5"
          rx="1.2"
          fill={accentColor}
          className="brand-logo-dot"
        />

        {/* Registered trademark symbol ® */}
        <text
          x="337"
          y="29"
          fill={mainColor}
          fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          fontWeight="700"
          fontSize="16"
          opacity="0.85"
        >
          ®
        </text>

        {/* Geometric wide-tracked 'DIGITAL' tucked neatly between 'p' and 'g' descenders */}
        <text
          x="50"
          y="84"
          fill={subColor}
          className="brand-logo-sub"
          fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          fontWeight="800"
          fontSize="18.5"
          letterSpacing="11.2"
        >
          DIGITAL
        </text>
      </svg>
    </div>
  );

  if (!asLink) return content;
  return (
    <Link href="/" className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
