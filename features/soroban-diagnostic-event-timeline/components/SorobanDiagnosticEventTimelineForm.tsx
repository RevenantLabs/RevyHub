"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Input, Textarea } from "@/core/ui/Input";
import { copy } from "@/features/soroban-diagnostic-event-timeline/copy";
import { boundaryMixedSimulationBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/boundary.fixture";
import { normalGetTransactionBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";
import type { RawDiagnosticTimelineInput } from "@/features/soroban-diagnostic-event-timeline/types";

export function SorobanDiagnosticEventTimelineForm({
  onSubmit,
  disabled = false,
}: {
  onSubmit: (input: RawDiagnosticTimelineInput) => void;
  disabled?: boolean;
}) {
  const [bundleText, setBundleText] = useState("");
  const [maxDepth, setMaxDepth] = useState("6");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit({ bundleText, maxDepth });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setBundleText(normalGetTransactionBundle);
            setMaxDepth("6");
          }}
        >
          {copy.loadNormalExample}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setBundleText(boundaryMixedSimulationBundle);
            setMaxDepth("3");
          }}
        >
          {copy.loadBoundaryExample}
        </Button>
      </div>

      <Field label={copy.bundleLabel} hint={copy.bundleHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={bundleText}
            onChange={(e) => setBundleText(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={6}
          />
        )}
      </Field>

      <Field label={copy.maxDepthLabel} hint={copy.maxDepthHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Input
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={maxDepth}
            onChange={(e) => setMaxDepth(e.target.value)}
            autoComplete="off"
          />
        )}
      </Field>

      <Button type="submit" disabled={disabled}>
        {copy.submit}
      </Button>
    </form>
  );
}
