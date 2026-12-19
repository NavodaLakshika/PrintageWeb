"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type { SessionPayload } from "@/lib/auth";

interface AuthScreenProps {
  onSuccess?: (user: SessionPayload) => void;
  redirectTo?: string;
}

/* ------------------------------------------------------------------ */
/* 3D rotating cube (pure CSS, Printage palette)                       */
/* ------------------------------------------------------------------ */

type CubeTone = "deep" | "brand" | "lime";

// Printage logo green (#118A36), lit from the top-left for a solid 3D look.
// Face order: front, back, right, left, top, bottom
const CUBE_TONES: Record<CubeTone, string[]> = {
  deep: ["#0D742D", "#07441A", "#095522", "#0B6327", "#1E9A45", "#042F11"],
  brand: ["#118A36", "#0A5A22", "#0B6B29", "#0E7C30", "#2DB356", "#064018"],
  lime: ["#16A043", "#0C6A2A", "#0F7E33", "#128E3A", "#3CC766", "#08501E"],
};

// Per-face lighting overlays (top face gets a bright sheen, bottom is shadowed)
const FACE_LIGHT = [
  "linear-gradient(145deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 40%, rgba(0,0,0,0.18) 100%)",
  "linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0.30) 100%)",
  "linear-gradient(160deg, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0.28) 100%)",
  "linear-gradient(120deg, rgba(255,255,255,0.16) 0%, rgba(0,0,0,0.20) 100%)",
  "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.10) 45%, rgba(0,0,0,0.08) 100%)",
  "linear-gradient(145deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.40) 100%)",
];

interface CubeProps {
  size: number;
  className?: string;
  tone?: CubeTone;
  spin?: number; // seconds per full rotation
  float?: number; // seconds per float cycle
  delay?: number;
  rx?: number; // starting rotation
  ry?: number;
  reverse?: boolean;
}

function Cube({
  size,
  className = "",
  tone = "deep",
  spin = 24,
  float = 7,
  delay = 0,
  rx = -20,
  ry = 30,
  reverse = false,
}: CubeProps) {
  // Slight overlap (0.5px) closes hairline seams between faces
  const half = size / 2 - 0.5;
  const colors = CUBE_TONES[tone];
  const faces = [
    `rotateY(0deg) translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Ground shadow (shrinks as the cube floats up) */}
      <div
        className="auth-cube-shadow absolute left-[12%] right-[12%] rounded-[50%]"
        style={{
          top: size * 1.22,
          height: Math.max(8, size * 0.18),
          background: "rgba(6, 64, 24, 0.38)",
          filter: `blur(${Math.max(4, size * 0.1)}px)`,
          animationDuration: `${float}s`,
          animationDelay: `${-delay}s`,
        }}
      />
      <div
        className="auth-cube-float h-full w-full"
        style={{
          perspective: size * 5,
          animationDuration: `${float}s`,
          animationDelay: `${-delay}s`,
        }}
      >
      <div
        className="auth-cube-spin relative h-full w-full"
        style={
          {
            transformStyle: "preserve-3d",
            animationDuration: `${spin}s`,
            animationDelay: `${-delay}s`,
            animationDirection: reverse ? "reverse" : "normal",
            "--rx": `${rx}deg`,
            "--ry": `${ry}deg`,
          } as React.CSSProperties
        }
      >
        {faces.map((transform, i) => (
          <div
            key={i}
            className="absolute inset-0"
            style={{
              transform,
              backgroundColor: colors[i],
              backgroundImage: FACE_LIGHT[i],
              boxShadow: `inset 0 0 ${Math.max(3, size * 0.08)}px rgba(0,0,0,0.30), inset 0 0 0 1px rgba(255,255,255,0.10)`,
              backfaceVisibility: "hidden",
            }}
          />
        ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Auth screen                                                          */
/* ------------------------------------------------------------------ */

export function AuthScreen({ onSuccess, redirectTo = "/admin" }: AuthScreenProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [stageScale, setStageScale] = useState(1);

  // Proportionally scale the entire 3D cube + card stage on shorter/smaller monitors
  // so small laptops match the exact balanced composition of large monitors.
  useEffect(() => {
    const updateScale = () => {
      if (window.innerWidth < 640) {
        setStageScale(1);
        return;
      }
      const heightScale = (window.innerHeight - 40) / 840;
      const widthScale = (window.innerWidth - 32) / 980;
      const next = Math.min(1, Math.max(0.64, Math.min(heightScale, widthScale)));
      setStageScale(next);
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register") {
      if (name.trim().length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      if (onSuccess) {
        onSuccess(data.user);
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const underlineInput =
    "w-full border-0 border-b-[1.5px] border-slate-400/80 bg-transparent px-0 pb-2 pt-1 text-sm text-slate-800 placeholder:text-slate-500 transition-colors focus:border-[#118A36] focus:outline-none focus:ring-0";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F4F7F5] via-[#E9EFEB] to-[#DCE6DF] px-4 py-10 text-slate-800 sm:h-screen sm:py-0 dark:from-[#050D08] dark:via-[#07170E] dark:to-[#0A1A10]">
      {/* Soft ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7AC143]/15 blur-[120px]"
      />

      {/* Back to Website */}
      <Link
        href="/"
        className="absolute left-4 top-4 z-40 inline-flex items-center gap-2 rounded-[5px] bg-white/80 px-4 py-2 text-xs font-semibold text-[#118A36] shadow-sm ring-1 ring-[#118A36]/15 backdrop-blur transition hover:bg-white hover:shadow sm:left-6 sm:top-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Printage Website
      </Link>

      {/* Theme toggle (top-right, mirrors Back link) */}
      <div className="absolute right-4 top-4 z-40 sm:right-6 sm:top-6">
        <ThemeToggle className="border border-[#118A36]/15 bg-white/80 text-[#118A36] shadow-sm backdrop-blur transition hover:bg-white" />
      </div>

      {/* Stage: cubes orbit the card (scales cleanly on smaller monitors to match large screens) */}
      <div
        className="relative flex w-full max-w-[980px] shrink-0 items-center justify-center py-16 sm:min-h-[640px]"
        style={
          stageScale < 1
            ? {
                transform: `scale(${stageScale})`,
                transformOrigin: "center center",
              }
            : undefined
        }
      >
        {/* ---- Cubes BEHIND the card (seen through frosted glass) ---- */}
        <Cube size={120} tone="deep" className="-right-4 top-[4%] sm:hidden" spin={26} float={8} />
        <Cube size={100} tone="brand" className="-left-4 bottom-[4%] sm:hidden" spin={28} float={7} delay={2} reverse />

        {/* ---- Cubes AROUND the card ---- */}
        <Cube size={52} tone="deep" className="left-[31%] top-[4%] hidden sm:block" spin={14} float={6} delay={1} rx={-30} ry={20} />
        <Cube size={66} tone="lime" className="left-[28%] top-[17%] hidden sm:block" spin={18} float={7} delay={2} rx={15} ry={-35} reverse />
        <Cube size={96} tone="brand" className="left-[20%] top-[40%] hidden md:block" spin={22} float={8} delay={4} rx={-25} ry={40} />
        <Cube size={104} tone="deep" className="bottom-[14%] left-[22%] hidden md:block" spin={24} float={9} delay={1.5} rx={20} ry={25} reverse />
        <Cube size={96} tone="deep" className="right-[14%] top-[30%] hidden md:block" spin={20} float={7} delay={2.5} rx={-15} ry={-30} />
        <Cube size={104} tone="brand" className="bottom-[16%] right-[22%] hidden sm:block" spin={26} float={8} delay={3.5} rx={30} ry={15} />
        <Cube size={40} tone="lime" className="bottom-[10%] right-[18%] hidden sm:block" spin={12} float={5} delay={0.5} rx={-35} ry={45} reverse />
        <Cube size={34} tone="lime" className="left-[14%] top-[22%] hidden lg:block" spin={11} float={6} delay={2} />
        <Cube size={44} tone="brand" className="right-[8%] bottom-[34%] hidden lg:block" spin={15} float={6} delay={1} reverse />

        {/* ---- Card + cubes that overlap it ---- */}
        <div className="relative z-20 w-full max-w-[380px]">
          {/* Big cube BEHIND the top-right corner (shows through the frosted card) */}
          <Cube size={180} tone="deep" className="-right-[110px] -top-[90px] z-0 hidden sm:block" spin={30} float={9} rx={-18} ry={35} />
          {/* Cube BEHIND the bottom edge */}
          <Cube size={150} tone="brand" className="-bottom-[95px] left-[18%] z-0 hidden sm:block" spin={34} float={8} delay={3} rx={25} ry={-20} reverse />
          {/* Cube IN FRONT overlapping the bottom-left corner */}
          <Cube size={110} tone="brand" className="-bottom-[55px] -left-[70px] z-30 hidden sm:block" spin={22} float={7} delay={1.5} rx={20} ry={-30} />
          {/* Small cube IN FRONT peeking over the top-left edge */}
          <Cube size={58} tone="lime" className="-left-[30px] -top-[34px] z-30" spin={16} float={6} delay={2.5} rx={-30} ry={25} reverse />
          {/* Small cube IN FRONT on the right edge */}
          <Cube size={46} tone="deep" className="-right-[24px] bottom-[28%] z-30 hidden sm:block" spin={13} float={5} delay={0.8} rx={35} ry={-40} />

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 w-full rounded-[5px] border border-white/80 bg-white/85 px-7 py-9 shadow-[0_30px_80px_rgba(11,93,36,0.20),0_4px_14px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:px-9 sm:py-10"
        >
          <BrandLogo size="sm" asLink={false} className="mb-6" />

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-slate-900">
                {mode === "login" ? "Welcome Back!" : "Create Account"}
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                {mode === "login"
                  ? "Let\u2019s get work on track."
                  : "Set up your Printage studio access."}
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                {mode === "register" && (
                  <input
                    required
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className={underlineInput}
                  />
                )}

                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className={underlineInput}
                />

                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "register" ? "Password (min 6 chars)" : "Password"}
                    className={`${underlineInput} pr-8`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute bottom-2 right-0 text-slate-500 transition hover:text-[#118A36]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {mode === "register" && (
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className={underlineInput}
                  />
                )}

                {mode === "login" && (
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <button
                      type="button"
                      onClick={() => setRememberMe((prev) => !prev)}
                      className="inline-flex items-center gap-2 font-medium hover:text-slate-800"
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition ${
                          rememberMe
                            ? "border-[#118A36] bg-[#118A36] text-white"
                            : "border-slate-400 bg-white"
                        }`}
                      >
                        {rememberMe && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      Remember me
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setError(
                          "Contact your Printage studio administrator or create a new admin account."
                        )
                      }
                      className="font-medium transition hover:text-[#118A36]"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                {error && (
                  <div className="rounded-[5px] border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                    {error}
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-[5px] bg-[#118A36] py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(11,93,36,0.35)] transition hover:bg-[#0E752C] disabled:opacity-60"
                >
                  {loading
                    ? mode === "login"
                      ? "Logging in..."
                      : "Creating account..."
                    : mode === "login"
                    ? "Log In"
                    : "Sign Up"}
                </motion.button>
              </form>

              {mode === "login" && (
                <div className="mt-5 rounded-[5px] border border-[#118A36]/20 bg-[#EBF7E3]/70 px-3.5 py-2.5 text-[11px] text-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold uppercase tracking-wider text-[#118A36]">
                      Demo Login
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("demo@printage.studio");
                        setPassword("demo1234");
                        setError(null);
                      }}
                      className="rounded-[5px] bg-[#118A36] px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-[#0E752C]"
                    >
                      Auto-fill
                    </button>
                  </div>
                  <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-slate-600">
                    <div>Email: demo@printage.studio</div>
                    <div>Pass: demo1234</div>
                  </div>
                </div>
              )}

              <p className="mt-5 text-center text-xs text-slate-600">
                {mode === "login" ? "Don\u2019t have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => switchMode(mode === "login" ? "register" : "login")}
                  className="font-semibold text-[#118A36] underline-offset-4 hover:underline"
                >
                  {mode === "login" ? "Sign up" : "Log in"}
                </button>
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>
        </div>
      </div>
    </div>
  );
}
