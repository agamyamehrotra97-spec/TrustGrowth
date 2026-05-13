import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import { createElement } from "react";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCase, type ReportPayload } from "@/lib/data/cases";
import { applyDocumentUploads } from "@/lib/aace-rules";
import { ReportPDFDocument } from "@/lib/pdf/report-document";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const user = await requireUserFast();

  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      report:    true,
      documents: { orderBy: { uploadedAt: "asc" } },
    },
  });

  if (!project || !project.report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  const storedPayload = project.report.payload as unknown as Partial<ReportPayload>;
  const fresh = getCase(
    project.product,
    project.capacityLow,
    project.capacityHigh,
    project.location,
  ).report;

  const data: ReportPayload = { ...fresh, ...storedPayload } as ReportPayload;
  data.narrative    = { ...fresh.narrative,    ...(storedPayload.narrative    ?? {}) };
  data.mismatch     = { ...fresh.mismatch,     ...(storedPayload.mismatch     ?? {}) };
  data.varianceFlags = { ...fresh.varianceFlags, ...(storedPayload.varianceFlags ?? {}) };

  const uploadedCategories = project.documents.map((d) => d.category as string);
  const aaceItems = applyDocumentUploads(data.aaceDeliverables, uploadedCategories);

  const generatedAt = new Date(project.report.generatedAt)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ") + " UTC";

  const userStage = (project.userClaimedStage ?? data.userClaimedStage ?? "FEL_1");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const el = createElement(ReportPDFDocument as any, {
    product:      project.product,
    capacityLow:  project.capacityLow,
    capacityHigh: project.capacityHigh,
    capacityUnit: project.capacityUnit,
    location:     project.location,
    company:      user.companyName ?? user.email,
    generatedAt,
    userStage,
    data,
    aaceItems,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stream = await renderToStream(el as any);

  const filename = `TrustGrowth-FEL1-${project.product.replace(/\s+/g, "-")}-${Date.now()}.pdf`;

  // Convert the readable stream to a Response
  const nodeReadable = stream as unknown as NodeJS.ReadableStream;
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    nodeReadable.on("data", (chunk: Buffer) => chunks.push(chunk));
    nodeReadable.on("end", resolve);
    nodeReadable.on("error", reject);
  });
  const buffer = Buffer.concat(chunks);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length":      String(buffer.length),
    },
  });
}
