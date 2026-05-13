"use client";

import { useEffect, useRef, useState } from "react";
import { saveEdit } from "@/app/project/[id]/report/actions";

type Status = "idle" | "saving" | "saved" | "dirty";

export function EditableMini({
  title,
  projectId,
  contentKey,
  pathway,
  original,
  initial,
}: {
  title: string;
  projectId: string;
  contentKey: string;
  pathway: string;
  original: string;
  initial: string;
}) {
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<Status>(initial !== original ? "saved" : "idle");
  const lastSavedRef = useRef(initial);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const taRef = useRef<HTMLTextAreaElement | null>(null);

  // Auto-grow on content change so the box always fits its text
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }, [value]);

  useEffect(() => {
    if (value === lastSavedRef.current) return;
    setStatus("dirty");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setStatus("saving");
      try {
        await saveEdit({
          projectId,
          contentKey,
          pathway,
          originalText: original,
          editedText: value,
        });
        lastSavedRef.current = value;
        setStatus("saved");
      } catch {
        setStatus("dirty");
      }
    }, 900);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [value, projectId, contentKey, pathway, original]);

  const edited = value !== original;

  const statusBadge = (() => {
    if (status === "saving")
      return { text: "saving…", cls: "text-ink-3" };
    if (status === "dirty")
      return { text: "unsaved", cls: "text-signal-amber" };
    if (edited)
      return { text: "✓ your edit", cls: "text-accent" };
    return { text: "AI draft · click to edit", cls: "text-ink-3" };
  })();

  return (
    <div
      className={`group relative bg-paper-2 px-6 py-5 border-l-[3px] transition-colors ${
        edited ? "border-l-accent" : "border-l-transparent hover:border-l-ink-3"
      }`}
    >
      <div className="flex items-baseline justify-between mb-2">
        <h4 className="font-serif text-[19px] font-semibold flex items-center gap-2">
          <PencilIcon className="text-ink-3 group-hover:text-accent transition-colors" />
          {title}
        </h4>
        <span
          className={`font-mono text-[10px] tracking-widest2 uppercase ${statusBadge.cls}`}
        >
          {statusBadge.text}
        </span>
      </div>

      <textarea
        ref={taRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={3}
        spellCheck={false}
        className={`w-full bg-paper text-[14px] text-ink-2 leading-[1.55] resize-none outline-none px-3 py-2 border border-dashed border-paper-3 cursor-text hover:border-ink-3 focus:bg-paper focus:border-solid focus:border-accent transition-colors overflow-hidden ${
          edited ? "italic border-accent/60" : ""
        }`}
      />

      <div className="flex items-center justify-between mt-2 min-h-[18px]">
        <span className="font-mono text-[10px] text-ink-3 tracking-widest2 uppercase">
          {edited ? "edited by you" : "click anywhere in the box to rewrite"}
        </span>
        {edited && (
          <button
            type="button"
            onClick={() => setValue(original)}
            className="font-mono text-[10px] text-ink-3 hover:text-accent tracking-widest2 uppercase"
          >
            ↻ Revert to AI draft
          </button>
        )}
      </div>
    </div>
  );
}

function PencilIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`inline-block ${className}`}
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}
