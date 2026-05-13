"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  product: z.string().min(2),
  capacityLow: z.coerce.number().int().positive(),
  capacityHigh: z.coerce.number().int().positive(),
  location: z.string().min(2),
});

export async function createProject(formData: FormData) {
  const user = await requireUser();

  // Free-tier gate: only one project allowed unless subscribed
  const existing = await prisma.project.count({ where: { userId: user.id } });
  if (existing >= 1 && user.subscriptionStatus === "FREE") {
    return {
      error:
        "Free tier supports one project. Subscribe at $200/month to start more.",
    };
  }

  const parsed = schema.safeParse({
    product: formData.get("product"),
    capacityLow: formData.get("capacityLow"),
    capacityHigh: formData.get("capacityHigh"),
    location: formData.get("location"),
  });

  if (!parsed.success) {
    return { error: "Please complete all fields with valid values." };
  }

  if (parsed.data.capacityHigh < parsed.data.capacityLow) {
    return { error: "Capacity high must be ≥ capacity low." };
  }

  const project = await prisma.project.create({
    data: {
      userId: user.id,
      ...parsed.data,
      status: "DRAFT",
    },
  });

  revalidatePath("/dashboard");
  redirect(`/project/${project.id}/probes`);
}

export async function deleteProject(projectId: string) {
  const user = await requireUser();
  await prisma.project.delete({
    where: { id: projectId, userId: user.id },
  });
  revalidatePath("/dashboard");
}
