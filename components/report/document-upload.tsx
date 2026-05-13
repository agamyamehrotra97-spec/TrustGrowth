"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type DocCategory = "MARKET_RESEARCH" | "CAPEX" | "SCHEDULE" | "ORG_CHART";

type Doc = {
  id: string;
  category: DocCategory;
  originalName: string;
  sizeBytes: number;
  uploadedAt: string;
};

const CATEGORIES: {
  key: DocCategory;
  label: string;
  description: string;
  hint: string;
  aaceUnlocks: string[];
}[] = [
  {
    key: "MARKET_RESEARCH",
    label: "Market Research",
    description: "Demand study, feedstock analysis, feasibility report",
    hint: "PDF, DOCX, XLSX accepted",
    aaceUnlocks: ["Block Flow Diagrams", "Soils & Hydrology"],
  },
  {
    key: "CAPEX",
    label: "CAPEX Study",
    description: "EPC quote, cost estimate, basis of design",
    hint: "PDF, DOCX, XLSX accepted",
    aaceUnlocks: ["WBS", "Code of Accounts", "Plot Plans", "PFDs"],
  },
  {
    key: "SCHEDULE",
    label: "Project Schedule",
    description: "Master schedule, Gantt chart, milestone plan",
    hint: "PDF, MPP, XLSX accepted",
    aaceUnlocks: ["Project Master Schedule", "Escalation Strategy"],
  },
  {
    key: "ORG_CHART",
    label: "Org Chart",
    description: "Project organization, RACI matrix, roles & responsibilities",
    hint: "PDF, DOCX, PPTX accepted",
    aaceUnlocks: ["Work Breakdown Structure", "Code of Accounts"],
  },
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentUpload({
  projectId,
  initialDocs,
}: {
  projectId: string;
  initialDocs: Doc[];
}) {
  const router = useRouter();
  const [docs, setDocs] = useState<Doc[]>(initialDocs);
  const [uploading, setUploading] = useState<DocCategory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const fileRefs = useRef<Record<DocCategory, HTMLInputElement | null>>({
    MARKET_RESEARCH: null,
    CAPEX: null,
    SCHEDULE: null,
    ORG_CHART: null,
  });

  const docsByCategory = (cat: DocCategory) =>
    docs.filter((d) => d.category === cat);

  async function handleFile(cat: DocCategory, file: File) {
    setUploading(cat);
    setError(null);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", cat);

    try {
      const res = await fetch(`/api/projects/${projectId}/documents`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Upload failed");
      }
      const doc = await res.json() as Doc;
      setDocs((prev) => [...prev, doc]);
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function handleRemove(docId: string) {
    setError(null);
    try {
      const res = await fetch(
        `/api/projects/${projectId}/documents?docId=${docId}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("Remove failed");
      setDocs((prev) => prev.filter((d) => d.id !== docId));
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Remove failed");
    }
  }

  return (
    <div>
      {error && (
        <div className="bg-signal-red/10 border border-signal-red text-signal-red font-mono text-[12px] px-4 py-3 mb-5">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {CATEGORIES.map((cat) => {
          const catDocs = docsByCategory(cat.key);
          const isUploading = uploading === cat.key;
          const hasUploads = catDocs.length > 0;

          return (
            <div
              key={cat.key}
              className={`border-2 p-5 transition-colors ${
                hasUploads
                  ? "border-signal-green bg-[#e6efe5]"
                  : "border-dashed border-ink-3 bg-paper-2"
              }`}
            >
              {/* Category header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-mono text-[10px] text-ink-3 tracking-widest uppercase mb-1">
                    {hasUploads ? "✓ Uploaded" : "Missing"}
                  </div>
                  <div className="font-serif text-[17px] font-medium leading-tight">
                    {cat.label}
                  </div>
                </div>
                {hasUploads && (
                  <span className="font-mono text-[10px] bg-signal-green text-paper px-2 py-0.5 tracking-wider">
                    {catDocs.length}
                  </span>
                )}
              </div>

              <p className="text-[12px] text-ink-3 leading-[1.5] mb-3">
                {cat.description}
              </p>

              {/* AACE unlocks */}
              <div className="font-mono text-[10px] text-ink-3 mb-4 leading-[1.6]">
                Unlocks:{" "}
                <span className="text-ink-2">{cat.aaceUnlocks.join(", ")}</span>
              </div>

              {/* Uploaded files */}
              {catDocs.length > 0 && (
                <div className="space-y-2 mb-4">
                  {catDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between bg-paper px-3 py-2 border border-signal-green/30"
                    >
                      <div className="min-w-0">
                        <div
                          className="font-mono text-[11px] text-ink truncate"
                          title={doc.originalName}
                        >
                          {doc.originalName}
                        </div>
                        <div className="font-mono text-[10px] text-ink-3">
                          {formatBytes(doc.sizeBytes)}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemove(doc.id)}
                        className="ml-2 text-ink-3 hover:text-signal-red font-mono text-[12px] flex-shrink-0"
                        title="Remove"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload trigger */}
              <input
                ref={(el) => { fileRefs.current[cat.key] = el; }}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mpp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(cat.key, file);
                  e.target.value = "";
                }}
              />
              <button
                onClick={() => fileRefs.current[cat.key]?.click()}
                disabled={isUploading}
                className={`w-full font-mono text-[11px] tracking-wider py-2 px-4 border transition-colors ${
                  isUploading
                    ? "border-ink-3 text-ink-3 cursor-wait"
                    : hasUploads
                    ? "border-signal-green text-signal-green hover:bg-signal-green hover:text-paper"
                    : "border-ink text-ink hover:bg-ink hover:text-paper"
                }`}
              >
                {isUploading
                  ? "UPLOADING…"
                  : hasUploads
                  ? "+ ADD ANOTHER"
                  : "UPLOAD DOCUMENT"}
              </button>
              <div className="font-mono text-[9px] text-ink-3 mt-2 text-center">
                {cat.hint} · max 25 MB
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
