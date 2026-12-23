"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy } from "@/features/response-shapes/copy";
import { annotatedSampleText } from "@/features/response-shapes/fixtures/responseShapes.fixture";
import { containsSecretKey } from "@/features/response-shapes/lib/secret-scan";
import type { RawResponseShapesInput } from "@/features/response-shapes/types";

export function ResponseShapesForm({
  onSubmit,
  onReset,
  pending,
  invalid
}: {
  onSubmit: (input: RawResponseShapesInput) => void;
  onReset: () => void;
  pending: boolean;
  invalid: boolean;
}) {
  const [bundle, setBundle] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ bundle });
    // Drop a refused seed from the field so it is not left on screen.
    if (containsSecretKey(bundle)) setBundle("");
  }

  function handleReset() {
    setBundle("");
    onReset();
  }

  function handleLoadSample() {
    setBundle(annotatedSampleText);
    onReset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label={copy.bundleLabel} hint={copy.bundleHint} required>
        {({ inputId, describedBy, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={bundle}
            onChange={(event) => setBundle(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={12}
            className="min-h-40"
          />
        )}
      </Field>

      <p className="text-xs leading-5 text-[#68758a]">{copy.sampleNote}</p>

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
