import type { CapexRow } from "@/lib/data/cases";
import { cn } from "@/lib/utils";

export function CapexTable({ rows, total }: { rows: CapexRow[]; total: number }) {
  return (
    <div className="border border-ink-3 overflow-x-auto bg-paper">
      <table className="w-full border-collapse font-mono text-[12px] tabular-nums">
        <thead>
          <tr className="bg-ink text-paper">
            <th className="px-3 py-3 text-left font-medium tracking-widest2 text-[11px] uppercase border-b-2 border-accent w-[44%]">
              Category
            </th>
            <th className="px-3 py-3 text-right font-medium tracking-widest2 text-[11px] uppercase border-b-2 border-accent">
              AACE
            </th>
            <th className="px-3 py-3 text-right font-medium tracking-widest2 text-[11px] uppercase border-b-2 border-accent">
              USD ($M)
            </th>
            <th className="px-3 py-3 text-right font-medium tracking-widest2 text-[11px] uppercase border-b-2 border-accent">
              INR (₹ Cr)
            </th>
            <th className="px-3 py-3 text-right font-medium tracking-widest2 text-[11px] uppercase border-b-2 border-accent">
              Total ₹ Cr
            </th>
            <th className="px-3 py-3 text-right font-medium tracking-widest2 text-[11px] uppercase border-b-2 border-accent">
              %
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              className={cn(
                r.bold
                  ? "bg-paper-2 font-semibold border-b border-ink-3"
                  : "border-b border-paper-3",
              )}
            >
              <td
                className={cn(
                  "px-3 py-2 text-left whitespace-pre",
                  r.bold ? "text-ink" : "text-ink-2",
                )}
              >
                {r.cat}
              </td>
              <td className="px-3 py-2 text-right">{r.method}</td>
              <td className="px-3 py-2 text-right">
                {r.usd != null ? r.usd.toFixed(1) : "—"}
              </td>
              <td className="px-3 py-2 text-right">{r.inr ?? "—"}</td>
              <td
                className={cn(
                  "px-3 py-2 text-right",
                  r.bold && "font-bold",
                )}
              >
                {r.total.toFixed(1)}
              </td>
              <td
                className={cn(
                  "px-3 py-2 text-right",
                  r.bold ? "text-accent" : "text-ink-3",
                )}
              >
                {r.pct.toFixed(1)}%
              </td>
            </tr>
          ))}
          <tr className="bg-ink text-paper font-bold">
            <td className="px-3 py-3 text-left text-[14px]">
              TOTAL CLASS-5 ESTIMATE
            </td>
            <td colSpan={3} />
            <td className="px-3 py-3 text-right text-[16px] text-accent">
              ₹ {total.toLocaleString()} Cr
            </td>
            <td className="px-3 py-3 text-right">100%</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
