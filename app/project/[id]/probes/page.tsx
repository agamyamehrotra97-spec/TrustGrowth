import { notFound } from "next/navigation";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
import { getCase } from "@/lib/data/cases";
import { ResearchAndProbes } from "./flow";

export default async function Page({ params }: { params: { id: string } }) {
  const user = await requireUserFast();
  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: user.id },
    include: { answers: { orderBy: { probeId: "asc" } } },
  });

  if (!project) notFound();

  const answers: Record<number, number> = {};
  for (const a of project.answers) answers[a.probeId] = a.selectedIndex;

  const kase = getCase(
    project.product,
    project.capacityLow,
    project.capacityHigh,
    project.location,
  );

  return (
    <AppShell>
      <ResearchAndProbes
        project={{
          id: project.id,
          product: project.product,
          capacityLow: project.capacityLow,
          capacityHigh: project.capacityHigh,
          capacityUnit: project.capacityUnit,
          location: project.location,
        }}
        company={user.companyName ?? "your company"}
        probes={kase.probes}
        researchHints={kase.researchHints}
        caseId={kase.id}
        initialAnswers={answers}
      />
    </AppShell>
  );
}
