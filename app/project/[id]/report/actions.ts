"use server";

import { z } from "zod";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isDeepRewrite } from "@/lib/lead-heat";

// ─────────────────────────────────────────────────────────────────────────────
// Return tracking (§25)
// Logs a visit and de-dupes within a 5-minute window to avoid double-counting
// a single page load triggering multiple effects.
// ─────────────────────────────────────────────────────────────────────────────

const visitSchema = z.object({
  projectId: z.string(),
  path: z.string().max(255),
});

export async function logReturnVisit(input: { projectId: string; path: string }) {
  const user = await requireUserFast();
  const parsed = visitSchema.parse(input);

  // Confirm project belongs to user
  const project = await prisma.project.findFirst({
    where: { id: parsed.projectId, userId: user.id },
    select: { id: true },
  });
  if (!project) return { ok: false as const };

  // De-dupe: skip if same path was logged in the last 5 minutes
  const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
  const recent = await prisma.returnVisit.findFirst({
    where: {
      userId: user.id,
      projectId: parsed.projectId,
      path: parsed.path,
      createdAt: { gte: fiveMinAgo },
    },
    select: { id: true },
  });
  if (recent) return { ok: true as const, skipped: true };

  await prisma.returnVisit.create({
    data: {
      userId: user.id,
      projectId: parsed.projectId,
      path: parsed.path,
    },
  });

  return { ok: true as const };
}

// ─────────────────────────────────────────────────────────────────────────────
// Edit-behavior tracking (§24)
// One row per (projectId, contentKey). Each save increments editCount and
// accumulates totalEditDepth (chars-changed). Latest editedText is rendered
// in place of the AI-generated copy.
// ─────────────────────────────────────────────────────────────────────────────

const editSchema = z.object({
  projectId: z.string(),
  contentKey: z.string().max(60),
  pathway: z.string().max(20),
  originalText: z.string().max(4000),
  editedText: z.string().max(4000),
});

function charDelta(a: string, b: string): number {
  // Cheap proxy for edit depth: absolute char-count difference + a contribution
  // for content that's been swapped wholesale at the same length.
  const lenDelta = Math.abs(a.length - b.length);
  if (a === b) return 0;
  if (lenDelta === 0) return Math.round(a.length * 0.6); // wholesale rewrite same length
  return lenDelta;
}

export async function saveEdit(input: {
  projectId: string;
  contentKey: string;
  pathway: string;
  originalText: string;
  editedText: string;
}) {
  const user = await requireUserFast();
  const parsed = editSchema.parse(input);

  const project = await prisma.project.findFirst({
    where: { id: parsed.projectId, userId: user.id },
    select: { id: true },
  });
  if (!project) return { ok: false as const };

  // No-op if user reverted to original
  if (parsed.editedText.trim() === parsed.originalText.trim()) {
    return { ok: true as const, skipped: true };
  }

  const existing = await prisma.narrativeEdit.findUnique({
    where: {
      projectId_contentKey: {
        projectId: parsed.projectId,
        contentKey: parsed.contentKey,
      },
    },
  });

  const newDepth = existing
    ? charDelta(existing.editedText, parsed.editedText)
    : charDelta(parsed.originalText, parsed.editedText);

  await prisma.narrativeEdit.upsert({
    where: {
      projectId_contentKey: {
        projectId: parsed.projectId,
        contentKey: parsed.contentKey,
      },
    },
    update: {
      editedText: parsed.editedText,
      editCount: { increment: 1 },
      totalEditDepth: { increment: newDepth },
    },
    create: {
      projectId: parsed.projectId,
      contentKey: parsed.contentKey,
      pathway: parsed.pathway,
      originalText: parsed.originalText,
      editedText: parsed.editedText,
      editCount: 1,
      totalEditDepth: newDepth,
    },
  });

  return { ok: true as const, deep: isDeepRewrite(newDepth) };
}
