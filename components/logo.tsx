import { cn } from "@/lib/utils";

export function Logo({
  size = 32,
  className,
  invert = false,
}: {
  size?: number;
  className?: string;
  invert?: boolean;
}) {
  const bg = invert ? "#FFFFFF" : "#1B5C3A";
  const line = invert ? "#1B5C3A" : "#FFFFFF";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <rect width="32" height="32" rx="6" fill={bg} />
      <path
        d="M 6 22 L 11 12 L 16 19 L 21 8 L 26 17"
        stroke={line}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="12" r="1.5" fill={line} />
      <circle cx="21" cy="8" r="1.5" fill={line} />
      <circle cx="26" cy="17" r="1.5" fill={line} />
    </svg>
  );
}

export function Wordmark({ invert = false }: { invert?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={28} invert={invert} />
      <span
        className={cn(
          "font-sans text-[15px] font-700 tracking-tight",
          invert ? "text-white" : "text-ink",
        )}
        style={{ fontWeight: 700 }}
      >
        TrustGrowth
      </span>
    </div>
  );
}
