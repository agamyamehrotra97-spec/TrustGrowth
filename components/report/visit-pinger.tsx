"use client";

import { useEffect } from "react";
import { logReturnVisit } from "@/app/project/[id]/report/actions";

export function VisitPinger({ projectId, path }: { projectId: string; path: string }) {
  useEffect(() => {
    logReturnVisit({ projectId, path }).catch(() => {});
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
