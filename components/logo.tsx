import { cn } from "@/lib/utils";

export function Logo({
  size = 40,
  className,
  invert = false,
}: {
  size?: number;
  className?: string;
  invert?: boolean;
}) {
  const ink = invert ? "#f5f0e8" : "#1a1612";
  const paper = invert ? "#1a1612" : "#f5f0e8";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <rect x="2" y="2" width="36" height="36" fill={ink} />
      <path
        d="M 8 28 L 14 14 L 20 24 L 26 10 L 32 22"
        stroke="#b8471f"
        strokeWidth="2"
        fill="none"
        strokeLinecap="square"
      />
      <circle cx="14" cy="14" r="2" fill={paper} />
      <circle cx="26" cy="10" r="2" fill={paper} />
      <circle cx="32" cy="22" r="2" fill={paper} />
    </svg>
  );
}

export function Wordmark({ invert = false }: { invert?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Logo size={36} invert={invert} />
      <div className="leading-none">
        <div
          className={cn(
            "font-serif text-[18px] font-semibold tracking-tight",
            invert ? "text-paper" : "text-ink",
          )}
        >
          TrustGrowth
        </div>
        <div
          className={cn(
            "font-mono text-[9.5px] tracking-widest2 uppercase mt-0.5",
            invert ? "text-paper-3" : "text-ink-3",
          )}
        >
          AI Project Navigator
        </div>
      </div>
    </div>
  );
}
