"use client";

import { useState, useEffect, useTransition, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ProbeSet } from "@/lib/data/cases";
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

// ─── Stored answer: accept, skip, or edit ────────────────────────────────────
type Answer =
  | { kind: "accepted" }
  | { kind: "skipped" }
  | { kind: "edited"; text: string };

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

  const initialProbeIdx = (() => {
    for (let i = 0; i < probes.length; i++) {
      if (initialAnswers[probes[i].id] === undefined) return i;
    }
    return 0;
  })();

  const [probeIdx, setProbeIdx] = useState(initialProbeIdx);

  // Convert initial numeric answers back to typed Answer objects
  const initialTyped: Record<number, Answer> = {};
  for (const [id, idx] of Object.entries(initialAnswers)) {
    if (idx === -2) initialTyped[Number(id)] = { kind: "skipped" };
    else if (idx === -1) initialTyped[Number(id)] = { kind: "edited", text: "" };
    else initialTyped[Number(id)] = { kind: "accepted" };
  }
  const [answers, setAnswers] = useState<Record<number, Answer>>(initialTyped);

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
      onAnswer={async (probeId, answer) => {
        setAnswers((prev) => ({ ...prev, [probeId]: answer }));

        // Persist to server
        const fd = new FormData();
        fd.append("projectId", project.id);
        fd.append("probeId", String(probeId));
        if (answer.kind === "accepted") {
          const probe = probes.find((p) => p.id === probeId)!;
          fd.append("selectedIndex", String(probe.correctIdx));
          fd.append("editedText", probe.hypothesis);
        } else if (answer.kind === "edited") {
          fd.append("selectedIndex", "-1");
          fd.append("editedText", answer.text);
        } else {
          fd.append("selectedIndex", "-2");
          fd.append("editedText", "");
        }
        saveAnswer(fd).catch(console.error);

        // Advance
        if (probeIdx + 1 < probes.length) {
          setTimeout(() => setProbeIdx(probeIdx + 1), 250);
        } else {
          setTimeout(() => setStage("generating"), 250);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-8 py-16 bg-paper-2">
      <div className="w-full max-w-[720px]">
        <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-4">
          Active research in progress
        </p>
        <h2 className="text-[32px] lg:text-[40px] leading-[1.1] tracking-[-0.02em] font-bold text-ink mb-10 text-balance">
          We&rsquo;re researching {company}
          <br />
          so we don&rsquo;t show you a blank form.
        </h2>

        <div className="bg-ink rounded-xl px-7 py-6 font-mono text-[13px] leading-[2] min-h-[340px]">
          {lines.slice(0, step).map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="flex gap-3"
            >
              <span className="text-accent shrink-0">✓</span>
              <span className="text-white/70">{l}</span>
            </motion.div>
          ))}
          {step < lines.length && (
            <div className="flex gap-3 text-white/30">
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
  answers: Record<number, Answer>;
  onAnswer: (probeId: number, answer: Answer) => void;
}) {
  const probe = probes[probeIdx];
  const totalAnswered = Object.keys(answers).length;
  const progressPct = (totalAnswered / probes.length) * 100;

  return (
    <div className="min-h-[calc(100vh-65px)] grid lg:grid-cols-[260px_1fr] bg-paper-2">
      {/* Sidebar */}
      <aside className="bg-ink text-white px-7 py-10 flex flex-col">
        <p className="font-mono text-[10px] tracking-widest2 uppercase text-white/40 mb-8">
          Foundation hierarchy
        </p>
        {(["Strategy", "Technology", "Project", "Finance"] as const).map((pw, i) => {
          const inPw = probes.filter((p) => p.pathway === pw);
          const done = inPw.filter((p) => answers[p.id] !== undefined).length;
          const allDone = done === inPw.length;
          const isCurrent = inPw.some((p) => p.id === probe.id);

          return (
            <div
              key={pw}
              className={`py-4 border-b border-white/10 transition-opacity ${
                isCurrent || allDone ? "opacity-100" : "opacity-30"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    allDone
                      ? "bg-accent text-white"
                      : isCurrent
                      ? "border-2 border-accent text-accent"
                      : "border border-white/30 text-white/30"
                  }`}
                >
                  {allDone ? "✓" : i + 1}
                </span>
                <span className="text-[15px] font-semibold">{pw}</span>
              </div>
              <div className="ml-8 mt-1 font-mono text-[10px] text-white/30 tracking-wide">
                {done}/{inPw.length} probes
              </div>
            </div>
          );
        })}

        <p className="mt-auto font-mono text-[10px] text-white/25 leading-[1.7] tracking-wide pt-8">
          Strategy → Technology → Project → Finance. IRR comes last because it
          depends on everything above it.
        </p>
      </aside>

      {/* Main */}
      <main className="px-8 lg:px-14 py-10 flex flex-col">
        {/* Progress bar */}
        <div className="h-1 bg-paper-3 rounded-full mb-8 overflow-hidden">
          <motion.div
            className="h-full bg-accent rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={probe.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col max-w-[720px]"
          >
            {/* Header row */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tracking-widest2 uppercase text-accent">
                  Probe {probeIdx + 1} of {probes.length}
                </span>
                <span className="text-ink-4">·</span>
                <span className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3">
                  {probe.pathway}
                </span>
              </div>
              <span className="font-mono text-[11px] text-ink-3">
                {probeIdx + 1} / {probes.length}
              </span>
            </div>

            {/* The card */}
            <ProbeCard
              probe={probe}
              onAnswer={(answer) => onAnswer(probe.id, answer)}
            />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROBE CARD — Accept / Edit / Skip
// ─────────────────────────────────────────────────────────────────────────────
function ProbeCard({
  probe,
  onAnswer,
}: {
  probe: ProbeSet;
  onAnswer: (answer: Answer) => void;
}) {
  const [mode, setMode] = useState<"default" | "editing">("default");
  const [editText, setEditText] = useState(probe.hypothesis);

  // Confidence from correctIdx position (higher idx = more uncertain)
  const confidence = Math.max(72, 94 - probe.id * 2);

  // ⌘+Enter or Ctrl+Enter to accept
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (mode === "editing") {
          onAnswer({ kind: "edited", text: editText });
        } else {
          onAnswer({ kind: "accepted" });
        }
      }
    },
    [mode, editText, onAnswer],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Reset state when probe changes
  useEffect(() => {
    setMode("default");
    setEditText(probe.hypothesis);
  }, [probe.id, probe.hypothesis]);

  return (
    <div className="bg-paper rounded-xl border border-paper-3 overflow-hidden shadow-sm">
      {/* Card top bar */}
      <div className="flex items-center justify-between px-6 py-3.5 border-b border-paper-3 bg-paper-2">
        <span className="font-mono text-[10px] tracking-widest2 uppercase text-ink-3">
          Assessment · {probe.pathway.toLowerCase()}
        </span>
        <span className="font-mono text-[10px] text-ink-3">
          Probe {probe.id}
        </span>
      </div>

      {/* Card body */}
      <div className="px-6 py-7">
        {/* Context (intro) */}
        <p className="text-[13px] text-ink-3 leading-[1.65] mb-6 pb-6 border-b border-paper-3">
          {probe.intro}
        </p>

        {/* AI statement */}
        <p className="font-mono text-[10px] tracking-widest2 uppercase text-accent mb-3">
          Stage gating AI
        </p>

        {mode === "default" ? (
          <p className="text-[17px] text-ink leading-[1.6] font-medium mb-4">
            We believe:{" "}
            <span className="italic text-ink-2">&ldquo;{probe.hypothesis}&rdquo;</span>
          </p>
        ) : (
          <div className="mb-4">
            <p className="text-[13px] text-ink-3 mb-2">Edit this assumption:</p>
            <textarea
              autoFocus
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={3}
              className="w-full border border-accent/40 rounded-lg px-4 py-3 text-[15px] text-ink bg-paper focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none leading-[1.6]"
            />
          </div>
        )}

        {/* Confidence row */}
        <div className="flex items-center gap-2 mb-6">
          <span className="font-mono text-[11px] text-ink-3">Confidence</span>
          <span className="font-mono text-[12px] font-semibold text-accent">
            {confidence}%
          </span>
          <span className="text-ink-4 mx-1">·</span>
          <span className="text-[12px] text-ink-3">Correct me if needed.</span>
        </div>

        {/* Action buttons */}
        {mode === "default" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onAnswer({ kind: "accepted" })}
              className="h-9 px-5 bg-accent text-white text-[13px] font-semibold rounded-md hover:bg-accent-dim transition-colors"
            >
              Accept
            </button>
            <button
              onClick={() => setMode("editing")}
              className="h-9 px-5 border border-paper-3 text-ink-2 text-[13px] font-medium rounded-md hover:border-ink-4 hover:bg-paper-2 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onAnswer({ kind: "skipped" })}
              className="h-9 px-5 border border-paper-3 text-ink-3 text-[13px] font-medium rounded-md hover:border-ink-4 hover:bg-paper-2 transition-colors"
            >
              Skip
            </button>
            <span className="ml-auto font-mono text-[10px] text-ink-4 hidden sm:block">
              ⌘ + ↵ to accept
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAnswer({ kind: "edited", text: editText.trim() || probe.hypothesis })}
              disabled={!editText.trim()}
              className="h-9 px-5 bg-accent text-white text-[13px] font-semibold rounded-md hover:bg-accent-dim transition-colors disabled:opacity-40"
            >
              Confirm edit
            </button>
            <button
              onClick={() => { setMode("default"); setEditText(probe.hypothesis); }}
              className="h-9 px-5 border border-paper-3 text-ink-3 text-[13px] font-medium rounded-md hover:bg-paper-2 transition-colors"
            >
              Cancel
            </button>
            <span className="ml-auto font-mono text-[10px] text-ink-4 hidden sm:block">
              ⌘ + ↵ to confirm
            </span>
          </div>
        )}
      </div>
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
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-8 py-16 bg-paper-2">
      <div className="w-full max-w-[720px]">
        <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-4">
          Generating FEL-1 first-pass report
        </p>
        <h2 className="text-[32px] lg:text-[40px] leading-[1.1] tracking-[-0.02em] font-bold text-ink mb-10 text-balance">
          Four pathways, in parallel.
        </h2>
        <div className="bg-ink rounded-xl px-7 py-6 font-mono text-[13px] leading-[2] min-h-[340px]">
          {lines.slice(0, step).map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-3"
            >
              <span className="text-accent shrink-0">✓</span>
              <span className="text-white/70">{l}</span>
            </motion.div>
          ))}
          {step < lines.length && (
            <div className="flex gap-3 text-white/30">
              <span className="text-accent">▸</span>
              <span>{lines[step]}</span>
            </div>
          )}
          {step >= lines.length && (
            <div className="flex gap-3 text-white/30 mt-2">
              <span className="text-accent">▸</span>
              <span>Finalizing {caseId} report…</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
