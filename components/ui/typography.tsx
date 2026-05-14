import { cn } from "@/lib/utils";

export function Eyebrow({
  children,
  accent = false,
  className,
}: {
  children: React.ReactNode;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "font-mono text-[11px] tracking-widest2 uppercase",
        accent ? "text-accent" : "text-ink-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <header className={cn("border-t border-paper-3 pt-4 mb-7", className)}>
      <h2 className="text-[28px] leading-tight tracking-tight font-bold text-ink mb-1.5">
        {title}
      </h2>
      {subtitle && <Eyebrow className="text-ink-3">{subtitle}</Eyebrow>}
    </header>
  );
}
