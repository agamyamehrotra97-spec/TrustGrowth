import { NextRequest, NextResponse } from "next/server";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { DocCategory } from "@prisma/client";

const VALID_CATEGORIES: DocCategory[] = [
  "MARKET_RESEARCH",
  "CAPEX",
  "SCHEDULE",
  "ORG_CHART",
];

// GET /api/projects/[id]/documents
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const user = await requireUserFast();

  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: user.id },
    select: { id: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const docs = await prisma.document.findMany({
    where: { projectId: params.id },
    orderBy: { uploadedAt: "asc" },
  });

  return NextResponse.json(docs);
}

// POST /api/projects/[id]/documents  (multipart/form-data)
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const user = await requireUserFast();

  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: user.id },
    select: { id: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file") as File | null;
  const category = formData.get("category") as string | null;

  if (!file || !category) {
    return NextResponse.json(
      { error: "file and category are required" },
      { status: 400 },
    );
  }

  if (!VALID_CATEGORIES.includes(category as DocCategory)) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }

  // Limit: max 25 MB
  if (file.size > 25 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 25 MB)" }, { status: 413 });
  }

  // Prototype: save metadata only (no binary storage)
  const doc = await prisma.document.create({
    data: {
      projectId: params.id,
      category: category as DocCategory,
      originalName: file.name,
      sizeBytes: file.size,
    },
  });

  return NextResponse.json(doc, { status: 201 });
}

// DELETE /api/projects/[id]/documents?docId=...
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const user = await requireUserFast();

  const { searchParams } = new URL(req.url);
  const docId = searchParams.get("docId");
  if (!docId) {
    return NextResponse.json({ error: "docId required" }, { status: 400 });
  }

  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: user.id },
    select: { id: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.document.deleteMany({
    where: { id: docId, projectId: params.id },
  });

  return NextResponse.json({ ok: true });
}
