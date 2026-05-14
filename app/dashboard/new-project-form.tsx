"use client";

import { useState, useTransition } from "react";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createProject } from "./actions";

export function NewProjectForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const r = await createProject(fd);
          if (r?.error) setError(r.error);
        });
      }}
      className="max-w-[760px] space-y-5"
    >
      <div>
        <Label htmlFor="product">Product</Label>
        <Input
          id="product"
          name="product"
          defaultValue="Phenol"
          placeholder="e.g. Phenol, MEG, Aniline"
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="capacityLow">Capacity — low</Label>
          <Input
            id="capacityLow"
            name="capacityLow"
            type="number"
            defaultValue="200"
            required
          />
        </div>
        <div>
          <Label htmlFor="capacityHigh">Capacity — high</Label>
          <Input
            id="capacityHigh"
            name="capacityHigh"
            type="number"
            defaultValue="300"
            required
          />
        </div>
        <div>
          <Label>Unit</Label>
          <Select defaultValue="KTPA" disabled>
            <option>KTPA</option>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          defaultValue="Dahej, Gujarat"
          placeholder="e.g. Dahej, Gujarat"
          required
        />
      </div>

      <div className="bg-accent-soft rounded-lg border border-accent/20 px-4 py-3 font-mono text-[12px] text-ink-2 leading-[1.55]">
        <strong className="text-accent tracking-widest2 uppercase">
          Curated cases ·{" "}
        </strong>
        <em>Phenol</em> and <em>MEG / Mono Ethylene Glycol</em> use deep
        comparables. Other products fall back to a scale-calibrated generic
        Class-5 estimate.
      </div>

      {error && (
        <div className="rounded-lg border border-signal-red/30 bg-signal-red/5 px-4 py-3 text-[13.5px] text-signal-red">
          {error}
        </div>
      )}

      <Button size="lg" disabled={pending}>
        {pending ? "Creating..." : "Begin research →"}
      </Button>
    </form>
  );
}
