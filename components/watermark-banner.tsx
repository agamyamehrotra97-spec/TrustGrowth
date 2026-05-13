export function WatermarkBanner() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-ink text-paper border-t border-accent">
      <div className="px-6 py-2 flex items-center justify-between font-mono text-[10.5px] tracking-widest2">
        <span className="uppercase">
          Generated using TrustGrowth AI Project Navigator — Data may not be correct
        </span>
        <a
          href="mailto:hk2223@cornell.edu"
          className="text-accent hover:text-paper transition-colors uppercase"
        >
          Bring a human in the loop → hk2223@cornell.edu
        </a>
      </div>
    </div>
  );
}
