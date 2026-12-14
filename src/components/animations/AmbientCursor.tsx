"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function AmbientCursor() {
  const [visible, setVisible] = useState(false);
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const springX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setVisible(true);
      mouseX.set(e.clientX - 220);
      mouseY.set(e.clientY - 220);
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [mouseX, mouseY]);

  return (
    <motion.div
      aria-hidden
      style={{
        x: springX,
        y: springY,
        opacity: visible ? 0.42 : 0,
      }}
      className="pointer-events-none fixed top-0 left-0 z-10 hidden md:block h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(122,193,67,0.16)_0%,rgba(17,138,54,0.09)_45%,rgba(17,138,54,0)_72%)] blur-3xl transition-opacity duration-500"
    />
  );
}

