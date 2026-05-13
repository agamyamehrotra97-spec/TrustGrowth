"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { completeOnboarding } from "./actions";

const TITLES = [
  "Promoter / Owner",
  "Strategy Head",
  "Corporate Development",
  "CFO",
  "CEO / MD",
  "Project Director",
  "Head of Capex",
  "Other",
];

const COUNTRIES = [
  "India",
  "United States",
  "United Arab Emirates",
  "Saudi Arabia",
  "Singapore",
  "United Kingdom",
  "Other",
];

export function OnboardingForm({
  defaults,
}: {
  defaults: { companyName: string; jobTitle: string; country: string };
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const result = await completeOnboarding(fd);
          if (result?.error) setError(result.error);
        });
      }}
      className="space-y-6"
    >
      <div>
        <Label htmlFor="companyName">Company name</Label>
        <Input
          id="companyName"
          name="companyName"
          defaultValue={defaults.companyName}
          placeholder="Acme Specialty Chemicals"
          required
        />
      </div>

      <div>
        <Label htmlFor="jobTitle">Job title</Label>
        <Select id="jobTitle" name="jobTitle" defaultValue={defaults.jobTitle || ""}>
          <option value="" disabled>
            Select your role
          </option>
          {TITLES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="country">Country</Label>
        <Select id="country" name="country" defaultValue={defaults.country}>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      {error && (
        <div className="border border-signal-red bg-accent-soft px-4 py-3 text-[13.5px] text-signal-red">
          {error}
        </div>
      )}

      <Button size="lg" className="w-full" disabled={pending}>
        {pending ? "Saving..." : "Continue to dashboard →"}
      </Button>
    </form>
  );
}
