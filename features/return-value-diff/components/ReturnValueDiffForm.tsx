"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy, errorDescriptionFor } from "@/features/return-value-diff/copy";
import {
  sampleAfter,
  sampleBefore
} from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";
import type {
  CaptureSide,
  RawReturnValueInput,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail
} from "@/features/return-value-diff/types";

export function ReturnValueDiffForm({
  onSubmit,
  onReset,
  pending,
  errorCode,
  errorDetail
}: {
  onSubmit: (input: RawReturnValueInput) => void;
  onReset: () => void;
  pending: boolean;
  errorCode?: ReturnValueDiffErrorCode;
  errorDetail?: ReturnValueDiffErrorDetail;
}) {
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [sampleLoaded, setSampleLoaded] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ before, after });
  }

  function handleReset() {
    setBefore("");
    setAfter("");
    setSampleLoaded(false);
    onReset();
  }

  function handleLoadSample() {
    setBefore(sampleBefore);
    setAfter(sampleAfter);
    setSampleLoaded(true);
  }

  function fieldError(side: CaptureSide): string | null {
    if (!errorCode || errorDetail?.field !== side) return null;
    return errorDescriptionFor(errorCode, errorDetail);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field
        label={copy.beforeLabel}
        hint={copy.beforeHint}
        error={fieldError("before")}
        required
      >
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={before}
            onChange={(event) => {
              setBefore(event.target.value);
              setSampleLoaded(false);
            }}
            autoComplete="off"
            spellCheck={false}
            rows={8}
          />
        )}
      </Field>

      <Field label={copy.afterLabel} hint={copy.afterHint} error={fieldError("after")} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={after}
            onChange={(event) => {
              setAfter(event.target.value);
              setSampleLoaded(false);
            }}
            autoComplete="off"
            spellCheck={false}
            rows={8}
          />
        )}
      </Field>

      {sampleLoaded ? (
        <p className="text-xs leading-5 text-[#146783]" role="status">
          {copy.sampleNote}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? copy.working : copy.submit}
        </Button>
        <Button type="button" variant="secondary" onClick={handleLoadSample}>
          {copy.loadSample}
        </Button>
        <Button type="button" variant="secondary" onClick={handleReset}>
          {copy.reset}
        </Button>
      </div>
    </form>
  );
}
