import Link from "next/link";
import { Wordmark } from "@/components/logo";

const links = {
  Platform: ["Platform", "Workflow", "Reports", "Forecasting", "Risk model"],
  Company: ["Methodology", "Research", "Customers", "Careers"],
  Legal: ["Privacy", "Terms", "DPA", "Security"],
};

export function Footer() {
  return (
    <footer className="bg-paper border-t border-paper-3 px-8 lg:px-16 pt-14 pb-8">
      <div className="max-w-[1320px] mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-10 mb-14">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Wordmark />
            <p className="text-[13px] text-ink-3 leading-[1.65] mt-4 max-w-[260px]">
              AI-powered project intelligence for large-scale capital programs.
              Reduce risk, improve forecasting, and structure decisions with
              confidence.
            </p>
            <p className="font-mono text-[10px] tracking-widest2 uppercase text-ink-3 mt-5">
              SOC 2 · ISO 27001 · GDPR
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([group, items]) => (
            <div key={group}>
              <p className="font-mono text-[10px] tracking-widest2 uppercase text-ink mb-4">{group}</p>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-[13px] text-ink-3 hover:text-ink transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-paper-3 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="font-mono text-[10px] text-ink-3 tracking-widest2 uppercase">
            © 2026 TrustGrowth Industrial Intelligence, Inc.
          </p>
          <p className="font-mono text-[10px] text-ink-3 tracking-widest2">
            v 1.0 · Build 2041.05
          </p>
        </div>
      </div>
    </footer>
  );
}
