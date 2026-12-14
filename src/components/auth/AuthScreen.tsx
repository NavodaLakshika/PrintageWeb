"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, KeyRound, User, LogIn, UserPlus, ArrowLeft, Check } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { SessionPayload } from "@/lib/auth";

interface AuthScreenProps {
  onSuccess?: (user: SessionPayload) => void;
  redirectTo?: string;
}

export function AuthScreen({ onSuccess, redirectTo = "/admin" }: AuthScreenProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F1F5F2] px-4 py-10 text-slate-800">
      {/* Subtle ambient background accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#118A36]/10 blur-[110px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#7AC143]/15 blur-[110px]"
      />

      {/* Back to Website link */}
      <div className="relative z-20 mb-6 w-full max-w-[880px]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-[#118A36] shadow-sm ring-1 ring-[#118A36]/15 backdrop-blur transition hover:bg-white hover:shadow"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Printage Website
        </Link>
      </div>

      {/* Main Overlapping Split-Card Container */}
      <div className="relative z-10 flex w-full max-w-[880px] flex-col items-center justify-center md:flex-row">
        {/* LEFT ELEVATED WHITE FORM CARD (overlaps the right green panel on desktop) */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 w-full max-w-[440px] rounded-2xl bg-white px-7 py-10 shadow-[0_24px_65px_rgba(11,93,36,0.16)] sm:px-10 sm:py-12 md:-mr-10 md:w-[450px]"
        >
          {/* Heading with subtle Printage green underline */}
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-800">
              {mode === "login" ? "Login please" : "Create account"}
            </h1>
            <div className="mx-auto mt-2.5 h-[2.5px] w-24 rounded-full bg-gradient-to-r from-[#118A36] to-[#7AC143]" />
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              onSubmit={handleSubmit}
              className="mt-9 space-y-4"
            >
              {/* Full Name (Create Account only) */}
              {mode === "register" && (
                <div className="group flex items-center overflow-hidden rounded-lg border border-slate-200/90 border-l-[3.5px] border-l-[#118A36] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.05)] transition focus-within:border-l-[#7AC143] focus-within:shadow-[0_6px_20px_rgba(17,138,54,0.14)]">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center text-slate-400 group-focus-within:text-[#118A36]">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="h-5 w-[1px] bg-slate-200" />
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Input your full name"
                    className="h-12 w-full bg-transparent px-3.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              )}

              {/* Email Input */}
              <div className="group flex items-center overflow-hidden rounded-lg border border-slate-200/90 border-l-[3.5px] border-l-[#118A36] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.05)] transition focus-within:border-l-[#7AC143] focus-within:shadow-[0_6px_20px_rgba(17,138,54,0.14)]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-slate-400 group-focus-within:text-[#118A36]">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="h-5 w-[1px] bg-slate-200" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Input your user ID or Email"
                  className="h-12 w-full bg-transparent px-3.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Password Input */}
              <div className="group flex items-center overflow-hidden rounded-lg border border-slate-200/90 border-l-[3.5px] border-l-[#118A36] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.05)] transition focus-within:border-l-[#7AC143] focus-within:shadow-[0_6px_20px_rgba(17,138,54,0.14)]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-slate-400 group-focus-within:text-[#118A36]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div className="h-5 w-[1px] bg-slate-200" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === "register"
                      ? "Create password (min 6 chars)"
                      : "Input your password"
                  }
                  className="h-12 w-full bg-transparent px-3.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Confirm Password (Create Account only) */}
              {mode === "register" && (
                <div className="group flex items-center overflow-hidden rounded-lg border border-slate-200/90 border-l-[3.5px] border-l-[#118A36] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.05)] transition focus-within:border-l-[#7AC143] focus-within:shadow-[0_6px_20px_rgba(17,138,54,0.14)]">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center text-slate-400 group-focus-within:text-[#118A36]">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <div className="h-5 w-[1px] bg-slate-200" />
                  <input
                    required
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="h-12 w-full bg-transparent px-3.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              )}

              {/* Remember me & Forgot Password row (Login mode) */}
              {mode === "login" && (
                <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => setRememberMe((prev) => !prev)}
                    className="inline-flex items-center gap-2 font-medium text-slate-600 hover:text-slate-800"
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition ${
                        rememberMe
                          ? "border-[#118A36] bg-[#118A36] text-white"
                          : "border-slate-300 bg-white"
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
                    className="font-medium text-slate-600 underline decoration-slate-400 underline-offset-4 transition hover:text-[#118A36] hover:decoration-[#118A36]"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              {/* Error Banner */}
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                  {error}
                </div>
              )}

              {/* Primary Submit Button */}
              <div className="pt-4 text-center">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-w-[152px] items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#118A36] to-[#16A34A] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_24px_rgba(17,138,54,0.38)] transition hover:from-[#0E752C] hover:to-[#118A36] disabled:opacity-60"
                >
                  {mode === "login" ? (
                    <LogIn className="h-3.5 w-3.5" />
                  ) : (
                    <UserPlus className="h-3.5 w-3.5" />
                  )}
                  {loading
                    ? mode === "login"
                      ? "LOGGING IN..."
                      : "CREATING..."
                    : mode === "login"
                    ? "LOG IN"
                    : "SIGN UP"}
                </motion.button>
              </div>
            </motion.form>
          </AnimatePresence>
        </motion.div>

        {/* RIGHT TALLER PRINTAGE GREEN ORGANIC-WAVE WELCOME PANEL */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-6 flex min-h-[340px] w-full max-w-[440px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#0D752C] via-[#118A36] to-[#084D1D] px-8 py-12 text-center text-white shadow-[0_28px_70px_rgba(11,93,36,0.35)] md:mt-0 md:min-h-[540px] md:w-[460px] md:pl-16"
        >
          {/* Layered Organic Wave Shapes (Printage Green & Lime Palette) */}
          <svg
            aria-hidden
            viewBox="0 0 500 600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="printageWaveTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7AC143" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#118A36" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="printageWaveBottom" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#074218" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#159A3E" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#7AC143" stopOpacity="0.35" />
              </linearGradient>
            </defs>

            {/* Top-right sweeping organic blob */}
            <path
              d="M 80,-20 C 120,160 280,250 430,200 C 490,180 510,90 520,-20 Z"
              fill="url(#printageWaveTop)"
            />
            {/* Mid-right floating lime accent lobe */}
            <path
              d="M 520,250 C 420,280 410,410 520,450 Z"
              fill="#7AC143"
              fillOpacity="0.28"
            />
            {/* Bottom layered fluid wave */}
            <path
              d="M -20,460 C 90,340 240,360 360,440 C 430,485 480,475 520,430 L 520,620 L -20,620 Z"
              fill="url(#printageWaveBottom)"
            />
            {/* Subtle secondary bottom wave */}
            <path
              d="M -20,520 C 130,440 290,560 520,490 L 520,620 L -20,620 Z"
              fill="#053312"
              fillOpacity="0.45"
            />
          </svg>

          {/* Content over organic waves */}
          <div className="relative z-10 flex flex-col items-center">
            <BrandLogo size="md" variant="white" asLink={false} className="mb-7" />

            <h2 className="font-display text-2xl font-extrabold tracking-wide text-white sm:text-3xl">
              {mode === "login" ? "WELCOME!" : "WELCOME BACK!"}
            </h2>
            <p className="mt-3 max-w-[260px] text-sm leading-relaxed text-emerald-50/90">
              {mode === "login"
                ? "Enter your details and start journey with us"
                : "Already have a Printage account? Sign in to manage your studio"}
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
              className="mt-7 rounded-md border border-white/30 bg-white/15 px-9 py-2.5 text-xs font-bold uppercase tracking-widest text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)] backdrop-blur-md transition hover:bg-[#7AC143] hover:border-[#7AC143] hover:text-[#05260F]"
            >
              {mode === "login" ? "SIGNUP" : "LOG IN"}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

