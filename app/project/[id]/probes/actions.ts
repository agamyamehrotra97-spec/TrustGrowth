"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser, requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCase } from "@/lib/data/cases";
import { computeEntryScore } from "@/lib/entry-score";

const answerSchema = z.object({
  projectId: z.string(),
  probeId: z.coerce.number().int().min(1).max(7),
  selectedIndex: z.coerce.number().int().min(-2),
  editedText: z.string().default(""),
});

export async function saveAnswer(formData: FormData) {
  const user = await requireUserFast();
  const parsed = answerSchema.parse({
    projectId: formData.get("projectId"),
    probeId: formData.get("probeId"),
    selectedIndex: formData.get("selectedIndex"),
    editedText: formData.get("editedText") ?? "",
  });

  const project = await prisma.project.findFirst({
    where: { id: parsed.projectId, userId: user.id },
  });
  if (!project) throw new Error("Project not found");

  const kase = getCase(
    project.product,
    project.capacityLow,
    project.capacityHigh,
    project.location,
  );
  const probe = kase.probes.find((p) => p.id === parsed.probeId);
  if (!probe) throw new Error("Probe not found");

  // -2 = skipped, -1 = edited (free text), 0+ = accepted
  const selectedText = parsed.editedText || "";

  await prisma.probeAnswer.upsert({
    where: {
      projectId_probeId: { projectId: parsed.projectId, probeId: parsed.probeId },
    },
    update: {
      selectedIndex: parsed.selectedIndex,
      selectedText,
      hypothesis: probe.hypothesis,
      pathway: probe.pathway,
    },
    create: {
      projectId: parsed.projectId,
      probeId: parsed.probeId,
      selectedIndex: parsed.selectedIndex,
      selectedText,
      hypothesis: probe.hypothesis,
      pathway: probe.pathway,
    },
  });

  return { success: true as const };
}

export async function completeProbes(projectId: string) {
  const user = await requireUser();

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: user.id },
    include: { answers: true },
  });
  if (!project) throw new Error("Project not found");

  const kase = getCase(
    project.product,
    project.capacityLow,
    project.capacityHigh,
    project.location,
  );

  // -2 (skipped) counts as answered
  const answeredIds = new Set(project.answers.map((a) => a.probeId));
  const allAnswered = kase.probes.every((p) => answeredIds.has(p.id));
  if (!allAnswered) {
    throw new Error("Not all probes answered");
  }

  await prisma.report.upsert({
    where: { projectId },
    update: { payload: kase.report as any, generatedAt: new Date() },
    create: { projectId, payload: kase.report as any },
  });

  // Compute Entry Score from probe answers (§22)
  const answersByProbe: Record<number, number> = {};
  for (const a of project.answers) answersByProbe[a.probeId] = a.selectedIndex;
  const capacityMid = Math.round((project.capacityLow + project.capacityHigh) / 2);
  const entry = computeEntryScore({
    probeAnswers: answersByProbe,
    jobTitle: user.jobTitle,
    capacityMid,
  });

  await prisma.project.update({
    where: { id: projectId },
    data: {
      status: "REPORT_READY",
      pdriOverall:       kase.report.pdri.overall,
      pdriStrategy:      kase.report.pdri.strategy.score,
      pdriTechnology:    kase.report.pdri.technology.score,
      pdriProject:       kase.report.pdri.project.score,
      pdriFinance:       kase.report.pdri.finance.score,
      inferredStage:     kase.report.inferredStage,
      userClaimedStage:  kase.report.userClaimedStage,
      entryScore:        entry.score,
      entryScoreFactors: entry.factors as any,
    },
  });

  // Mark free report used
  if (user.subscriptionStatus === "FREE" && !user.freeReportUsed) {
    await prisma.user.update({
      where: { id: user.id },
      data: { freeReportUsed: true },
    });
  }

  redirect(`/project/${projectId}/report`);
}
