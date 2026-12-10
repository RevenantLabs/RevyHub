"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy } from "@/features/soroban-storage-key-collision-auditor/copy";
import { boundaryBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/boundary.fixture";
import { normalCollisionBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";
import type { RawCollisionAuditInput } from "@/features/soroban-storage-key-collision-auditor/types";

export function SorobanStorageKeyCollisionAuditorForm({
  onSubmit,
  disabled = false,
}: {
  onSubmit: (input: RawCollisionAuditInput) => void;
  disabled?: boolean;
}) {
  const [batchText, setBatchText] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit({ batchText });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setBatchText(normalCollisionBatchJson)}
        >
          {copy.loadNormalExample}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setBatchText(boundaryBatchJson)}
        >
          {copy.loadBoundaryExample}
        </Button>
      </div>

      <Field label={copy.batchLabel} hint={copy.batchHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={7}
          />
        )}
      </Field>

      <Button type="submit" disabled={disabled}>
        {copy.submit}
      </Button>
    </form>
  );
}
