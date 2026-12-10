"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Input, Textarea } from "@/core/ui/Input";
import { copy } from "@/features/sponsorship-transfer-impact-auditor/copy";
import {
  boundaryAfterSnapshot,
  boundaryBeforeSnapshot,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/boundary.fixture";
import {
  NORMAL_BASE_RESERVE_XLM,
  normalAfterSnapshot,
  normalBeforeSnapshot,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";
import type { RawSponsorshipAuditInput } from "@/features/sponsorship-transfer-impact-auditor/types";

export function SponsorshipTransferImpactAuditorForm({
  onSubmit,
  disabled = false,
}: {
  onSubmit: (input: RawSponsorshipAuditInput) => void;
  disabled?: boolean;
}) {
  const [beforeSnapshot, setBeforeSnapshot] = useState("");
  const [afterSnapshot, setAfterSnapshot] = useState("");
  const [baseReserveXlm, setBaseReserveXlm] = useState("0.5");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ beforeSnapshot, afterSnapshot, baseReserveXlm });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setBeforeSnapshot(normalBeforeSnapshot);
            setAfterSnapshot(normalAfterSnapshot);
            setBaseReserveXlm(NORMAL_BASE_RESERVE_XLM);
          }}
        >
          {copy.loadNormalExample}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setBeforeSnapshot(boundaryBeforeSnapshot);
            setAfterSnapshot(boundaryAfterSnapshot);
            setBaseReserveXlm(NORMAL_BASE_RESERVE_XLM);
          }}
        >
          {copy.loadBoundaryExample}
        </Button>
      </div>

      <Field label={copy.beforeLabel} hint={copy.beforeHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={beforeSnapshot}
            onChange={(event) => setBeforeSnapshot(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={5}
          />
        )}
      </Field>

      <Field label={copy.afterLabel} hint={copy.afterHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={afterSnapshot}
            onChange={(event) => setAfterSnapshot(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={5}
          />
        )}
      </Field>

      <Field label={copy.baseReserveLabel} hint={copy.baseReserveHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Input
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={baseReserveXlm}
            onChange={(event) => setBaseReserveXlm(event.target.value)}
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
