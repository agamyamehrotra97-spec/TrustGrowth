"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  jobTitle: z.string().min(2, "Job title is required"),
  country: z.string().min(2, "Country is required"),
});

export async function completeOnboarding(formData: FormData) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const parsed = schema.safeParse({
    companyName: formData.get("companyName"),
    jobTitle: formData.get("jobTitle"),
    country: formData.get("country"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  // Persist in Clerk publicMetadata so it survives across sessions
  const client = await clerkClient();
  await client.users.updateUser(userId, {
    publicMetadata: {
      companyName: parsed.data.companyName,
      jobTitle: parsed.data.jobTitle,
      country: parsed.data.country,
      onboardingComplete: true,
    },
  });

  // Mirror to our DB
  await prisma.user.update({
    where: { clerkId: userId },
    data: parsed.data,
  });

  redirect("/dashboard");
}
