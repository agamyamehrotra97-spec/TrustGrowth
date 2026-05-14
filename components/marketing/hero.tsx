"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] } },
};

const stats = [
  { value: "$2.4B", label: "Capital under analysis" },
  { value: "37%", label: "Avg. risk reduction" },
  { value: "FEL 1–4", label: "Stage coverage" },
];

export function Hero() {
  return (
    <section id="platform" className="px-8 lg:px-16 pt-16 lg:pt-20 pb-16 max-w-[1320px] mx-auto">
      <div className="grid lg:grid-cols-[1fr_420px] gap-12 lg:gap-16 items-start">

        {/* Left column */}
        <motion.div initial="hidden" animate="visible" variants={stagger}>
          <motion.p variants={item} className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-5">
            Project Intelligence · v1
          </motion.p>

          <motion.h1
            variants={item}
            className="text-[44px] sm:text-[56px] lg:text-[68px] leading-[1.02] tracking-[-0.03em] font-bold text-ink text-balance"
          >
            Industrial project{" "}
            <br className="hidden lg:block" />
            intelligence,{" "}
            <span className="text-accent">engineered</span>
            <br className="hidden lg:block" />
            {" "}for capital decisions.
          </motion.h1>

          <motion.p
            variants={item}
            className="text-[15px] lg:text-[16px] leading-[1.65] text-ink-3 mt-6 max-w-[520px]"
          >
            TrustGrowth converts fragmented project information into structured
            forecasts, readiness scores, and risk insights — through an AI workflow
            built for the realities of large-scale execution.
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap items-center gap-3 mt-8">
            <Link
              href="/sign-up"
              className="h-10 px-5 bg-accent text-white text-[13px] font-semibold rounded-md inline-flex items-center hover:bg-accent-dim transition-colors"
            >
              Start Project Assessment
            </Link>
            <Link
              href="#reports"
              className="h-10 px-5 border border-paper-3 text-ink-2 text-[13px] font-medium rounded-md inline-flex items-center hover:border-ink-4 hover:bg-paper-2 transition-colors"
            >
              View Sample Report
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div variants={item} className="flex items-center gap-0 mt-10 pt-8 border-t border-paper-3">
            {stats.map((s, i) => (
              <div key={s.value} className="flex items-center">
                {i > 0 && <div className="w-px h-8 bg-paper-3 mx-6" />}
                <div>
                  <div className="text-[22px] font-bold text-ink tracking-tight leading-none">{s.value}</div>
                  <div className="font-mono text-[10px] tracking-widest2 uppercase text-ink-3 mt-1">{s.label}</div>
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right column — dashboard widget */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="hidden lg:block"
        >
          <div className="bg-accent rounded-xl p-5 shadow-2xl">
            {/* Card header */}
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] tracking-widest2 uppercase text-white/50">
                Active assessment
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-pulse" />
                <span className="font-mono text-[10px] text-white/50">live</span>
              </span>
            </div>

            <div className="text-[15px] font-semibold text-white mb-1">
              Refinery Expansion · Phase II
            </div>
            <div className="flex items-center gap-2 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-pulse-slow" />
              <span className="text-[12px] text-white/60">Generating insights</span>
            </div>

            {/* Readiness score */}
            <div className="bg-white/10 rounded-lg p-4 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] uppercase tracking-widest2 text-white/50">Readiness</span>
                <span className="text-[11px] font-semibold text-white/80 bg-white/15 px-2 py-0.5 rounded-full">+12 pts</span>
              </div>
              <div className="text-[40px] font-bold text-white leading-none mb-3">
                74<span className="text-[20px] text-white/50">/100</span>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full" style={{ width: "74%" }} />
              </div>
            </div>

            {/* Modules row */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Strategy", status: "ON TRACK" },
                { label: "Project", status: "WATCH" },
                { label: "Finance", status: "AT RISK" },
              ].map((m) => (
                <div key={m.label} className="bg-white/10 rounded-md p-2.5 text-center">
                  <div className="text-[10px] text-white/50 mb-1">{m.label}</div>
                  <div className={`font-mono text-[9px] font-semibold ${
                    m.status === "ON TRACK" ? "text-white/70" :
                    m.status === "WATCH" ? "text-yellow-300/80" : "text-red-300/80"
                  }`}>{m.status}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Below card */}
          <div className="flex items-center gap-2 mt-3 px-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="font-mono text-[10px] tracking-widest2 uppercase text-ink-3">
              System · live · 03 modules · 14 signals
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
