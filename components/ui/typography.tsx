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
        "font-mono text-[10.5px] tracking-widest2 uppercase",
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
    <header className={cn("border-t border-ink pt-4 mb-7", className)}>
      <h2 className="font-serif text-[32px] leading-none tracking-tight font-medium text-ink mb-1.5">
        {title}
      </h2>
      {subtitle && (
        <Eyebrow className="text-ink-3">{subtitle}</Eyebrow>
      )}
    </header>
  );
}
