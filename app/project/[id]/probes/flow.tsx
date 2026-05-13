"use client";

import { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ProbeSet } from "@/lib/data/cases";
import { Eyebrow } from "@/components/ui/typography";
import { saveAnswer, completeProbes } from "./actions";

type Project = {
  id: string;
  product: string;
  capacityLow: number;
  capacityHigh: number;
  capacityUnit: string;
  location: string;
};

type Stage = "research" | "probes" | "generating";

export function ResearchAndProbes({
  project,
  company,
  probes,
  researchHints,
  caseId,
  initialAnswers,
}: {
  project: Project;
  company: string;
  probes: ProbeSet[];
  researchHints: string[];
  caseId: string;
  initialAnswers: Record<number, number>;
}) {
  const startsAtProbes = Object.keys(initialAnswers).length > 0;
  const [stage, setStage] = useState<Stage>(startsAtProbes ? "probes" : "research");
  const [answers, setAnswers] = useState<Record<number, number>>(initialAnswers);

  // Find the first unanswered probe to resume at
  const initialProbeIdx = (() => {
    for (let i = 0; i < probes.length; i++) {
      if (initialAnswers[probes[i].id] === undefined) return i;
    }
    return 0;
  })();

  const [probeIdx, setProbeIdx] = useState(initialProbeIdx);

  if (stage === "research") {
    return (
      <ResearchScreen
        project={project}
        company={company}
        hints={researchHints}
        onDone={() => setStage("probes")}
      />
    );
  }

  if (stage === "generating") {
    return <GeneratingScreen projectId={project.id} caseId={caseId} />;
  }

  return (
    <ProbeFlow
      probes={probes}
      probeIdx={probeIdx}
      answers={answers}
      onAnswer={async (probeId, optionIdx) => {
        // Optimistic
        setAnswers((prev) => ({ ...prev, [probeId]: optionIdx }));

        // Persist (fire and forget; the next-probe transition continues regardless)
        const fd = new FormData();
        fd.append("projectId", project.id);
        fd.append("probeId", String(probeId));
        fd.append("selectedIndex", String(optionIdx));
        saveAnswer(fd).catch(console.error);

        // Advance
        if (probeIdx + 1 < probes.length) {
          setTimeout(() => setProbeIdx(probeIdx + 1), 280);
        } else {
          setTimeout(() => setStage("generating"), 280);
        }
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RESEARCH SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function ResearchScreen({
  project,
  company,
  hints,
  onDone,
}: {
  project: Project;
  company: string;
  hints: string[];
  onDone: () => void;
}) {
  const lines = [
    `Resolving ${company} from your verified domain`,
    `Searching annual reports, MoEF clearances, BSE filings for ${company}`,
    `Identifying relevant capacity announcements in ${project.product} chemistry`,
    `Cross-referencing leadership profiles and capital deployment history`,
    `Pulling India ${project.product} demand, import dependence, competitors`,
    `Locating named comparable projects at ${project.location} cluster`,
    ...hints.map((h) => `Indexing reference signal: ${h}`),
    `Building seven-probe foundation-hierarchy elicitation`,
  ];
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step < lines.length) {
      const t = setTimeout(() => setStep((s) => s + 1), 420);
      return () => clearTimeout(t);
    }
    const t = setTimeout(onDone, 700);
    return () => clearTimeout(t);
  }, [step, lines.length, onDone]);

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-8 py-16">
      <div className="w-full max-w-[860px]">
        <Eyebrow accent className="mb-4">
          Active research in progress
        </Eyebrow>
        <h2 className="font-serif text-[36px] lg:text-[44px] leading-[1.1] tracking-[-0.025em] font-medium mb-10 text-balance">
          We&rsquo;re researching {company}
          <br />
          so we don&rsquo;t show you a blank form.
        </h2>

        <div className="bg-ink text-paper px-7 py-6 font-mono text-[13px] leading-[1.85] min-h-[380px]">
          {lines.slice(0, step).map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="flex gap-3"
            >
              <span className="text-accent">✓</span>
              <span className="text-paper-2">{l}</span>
            </motion.div>
          ))}
          {step < lines.length && (
            <div className="flex gap-3 text-paper-3">
              <span className="text-accent">▸</span>
              <span>{lines[step]}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROBE FLOW
// ─────────────────────────────────────────────────────────────────────────────
function ProbeFlow({
  probes,
  probeIdx,
  answers,
  onAnswer,
}: {
  probes: ProbeSet[];
  probeIdx: number;
  answers: Record<number, number>;
  onAnswer: (probeId: number, optionIdx: number) => void;
}) {
  const probe = probes[probeIdx];

  return (
    <div className="min-h-[calc(100vh-80px)] grid lg:grid-cols-[280px_1fr]">
      {/* Sidebar */}
      <aside className="bg-ink text-paper p-8 lg:p-10">
        <Eyebrow accent className="mb-5">
          Foundation hierarchy
        </Eyebrow>
        {(["Strategy", "Technology", "Project", "Finance"] as const).map(
          (pw, i) => {
            const probesInPw = probes.filter((p) => p.pathway === pw);
            const allDone = probesInPw.every(
              (p) => answers[p.id] !== undefined,
            );
            const anyCurrent = probesInPw.some((p) => p.id === probe.id);
            return (
              <div
                key={pw}
                className={`py-4 border-b border-ink-2 transition-opacity ${
                  allDone || anyCurrent ? "opacity-100" : "opacity-40"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-[18px] h-[18px] rounded-full inline-flex items-center justify-center text-[10px] font-bold ${
                      allDone
                        ? "bg-accent text-ink border-0"
                        : "border border-paper-3 bg-transparent text-paper-3"
                    }`}
                  >
                    {allDone ? "✓" : i + 1}
                  </span>
                  <span className="font-serif text-[20px] font-medium">{pw}</span>
                </div>
                <div className="ml-7 mt-1 font-mono text-[10.5px] text-paper-3 tracking-wider">
                  {probesInPw.filter((p) => answers[p.id] !== undefined).length}/
                  {probesInPw.length} probes
                </div>
              </div>
            );
          },
        )}
        <p className="mt-7 font-mono text-[10.5px] text-paper-3 leading-[1.65] tracking-wider">
          Probes follow the foundation order: Strategy → Technology → Project →
          Finance. IRR comes last because it depends on everything above it.
        </p>
      </aside>

      {/* Main */}
      <main className="px-8 lg:px-16 py-12 max-w-[920px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={probe.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
          >
            <div className="flex items-baseline justify-between mb-6">
              <Eyebrow accent>
                Probe set {probe.id} of {probes.length} · Pathway: {probe.pathway}
              </Eyebrow>
              <Eyebrow>{Math.round((probeIdx / probes.length) * 100)}% complete</Eyebrow>
            </div>

            <div className="h-[2px] bg-paper-3 mb-10 relative">
              <motion.div
                className="absolute inset-y-0 left-0 bg-accent"
                initial={false}
                animate={{ width: `${(probeIdx / probes.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            <h2 className="font-serif text-[36px] lg:text-[44px] leading-[1.1] tracking-[-0.025em] font-medium mb-6 text-balance">
              {probe.title}
            </h2>

            <div className="border-l-[3px] border-accent bg-paper-2 px-6 py-5 mb-8 text-[15.5px] leading-[1.55] text-ink-2">
              {probe.intro}
            </div>

            <Eyebrow className="mb-2">Our hypothesis</Eyebrow>
            <div className="font-serif italic text-[22px] lg:text-[24px] font-medium mb-8 text-ink">
              &ldquo;{probe.hypothesis}&rdquo;
            </div>

            <Eyebrow className="mb-3">Confirm or correct</Eyebrow>
            <div className="grid gap-2.5">
              {probe.options.map((opt, i) => {
                const selected = answers[probe.id] === i;
                return (
                  <button
                    key={i}
                    onClick={() => onAnswer(probe.id, i)}
                    className={`flex items-center px-5 py-4 border-[1.5px] text-left transition-all ${
                      selected
                        ? "border-accent bg-paper-2"
                        : "border-paper-3 bg-paper hover:border-ink-3"
                    }`}
                  >
                    <span className="font-mono text-[12px] text-ink-3 mr-4 tracking-wider">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-[15px] flex-1">{opt}</span>
                    {i === probe.correctIdx && (
                      <span className="font-mono text-[10px] text-accent tracking-widest2 ml-3">
                        MATCHES RESEARCH
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GENERATING SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function GeneratingScreen({ projectId, caseId }: { projectId: string; caseId: string }) {
  const lines = [
    "Composing Strategy pathway with right-to-win narrative",
    "Composing Technology pathway with maturity-then-efficiency assessment",
    "Pulling Indian capex benchmarks: 3 named comparable projects",
    "Building Pluto-style discipline-by-discipline breakdown",
    "Computing L1 schedule with critical path",
    "Assembling AACE Class 5 deliverables panel",
    "Computing PDRI sub-scores across all four pathways",
    "Detecting foundation-hierarchy maturity mismatches",
    "Watermarking outputs",
  ];
  const [step, setStep] = useState(0);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (step < lines.length) {
      const t = setTimeout(() => setStep((s) => s + 1), 320);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      startTransition(() => {
        completeProbes(projectId).catch(console.error);
      });
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-8 py-16">
      <div className="w-full max-w-[860px] text-center">
        <Eyebrow accent className="mb-4">
          Generating FEL-1 first-pass report
        </Eyebrow>
        <h2 className="font-serif text-[36px] lg:text-[48px] leading-[1.1] tracking-[-0.03em] font-medium mb-10 text-balance">
          Four pathways, in parallel.
        </h2>
        <div className="text-left bg-ink text-paper px-7 py-6 font-mono text-[13px] leading-[1.85] min-h-[380px]">
          {lines.slice(0, step).map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-3"
            >
              <span className="text-accent">✓</span>
              <span className="text-paper-2">{l}</span>
            </motion.div>
          ))}
          {step < lines.length && (
            <div className="flex gap-3 text-paper-3">
              <span className="text-accent">▸</span>
              <span>{lines[step]}</span>
            </div>
          )}
          {step >= lines.length && (
            <div className="flex gap-3 text-paper-3 mt-2">
              <span className="text-accent">▸</span>
              <span>Finalizing {caseId} report…</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
