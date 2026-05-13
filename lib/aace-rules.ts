// AACE status upgrades triggered by document uploads.
// Each DocCategory flips specific AACE items upward (missing→inferred→provided).
// Status can only increase, never decrease.

import type { AACEItem } from "@/lib/data/cases";

// Status rank for comparison (higher = better)
const RANK: Record<AACEItem["status"], number> = {
  missing: 0,
  inferred: 1,
  provided: 2,
};

// Maps document category → { AACE item name → upgraded status }
const UPGRADES: Record<string, Record<string, AACEItem["status"]>> = {
  MARKET_RESEARCH: {
    "Soils & Hydrology":                   "inferred",
    "Block Flow Diagrams":                 "provided",
    "Plant Production / Facility Capacity": "provided",
  },
  CAPEX: {
    "Work Breakdown Structure":   "provided",
    "Project Code of Accounts":   "provided",
    "Escalation Strategy":        "inferred",
    "Plot Plans":                 "inferred",
    "Process Flow Diagrams":      "inferred",
    "Process Equipment List":     "provided",
    "Heat & Material Balances":   "inferred",
    "Utility Equipment List":     "inferred",
  },
  SCHEDULE: {
    "Project Master Schedule": "provided",
    "Escalation Strategy":     "provided",
    "Work Breakdown Structure": "inferred",
  },
  ORG_CHART: {
    "Work Breakdown Structure": "inferred",
    "Project Code of Accounts": "inferred",
    "Electrical One-Line":      "inferred",
  },
};

/**
 * Apply document-upload overrides to a set of AACE items.
 * Status only moves upward; the highest value across all uploaded
 * categories wins for each item.
 */
export function applyDocumentUploads(
  items: AACEItem[],
  categories: string[],
): AACEItem[] {
  // Collect the highest override for each item name
  const overrides: Record<string, AACEItem["status"]> = {};
  for (const cat of categories) {
    const rules = UPGRADES[cat] ?? {};
    for (const [name, newStatus] of Object.entries(rules)) {
      const current = overrides[name];
      if (!current || RANK[newStatus] > RANK[current]) {
        overrides[name] = newStatus;
      }
    }
  }

  // Apply overrides — only upgrade, never downgrade
  return items.map((item) => {
    const override = overrides[item.name];
    if (!override) return item;
    if (RANK[override] > RANK[item.status]) {
      return { ...item, status: override };
    }
    return item;
  });
}
