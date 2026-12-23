"use client";

import { type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { SampleControls } from "@/features/metadata-history/components/SampleControls";
import { copy } from "@/features/metadata-history/copy";

export function MetadataHistoryForm({
  value,
  onChange,
  onSubmit,
  onLoadSample,
  onReplace,
  onReset,
  pending,
  error
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onLoadSample: () => void;
  onReplace: () => void;
  onReset: () => void;
  pending: boolean;
  error?: string | null;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(value);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label={copy.formLabel} hint={copy.formHint} error={error} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={copy.formPlaceholder}
            autoComplete="off"
            spellCheck={false}
            rows={12}
          />
        )}
      </Field>
      <p className="text-xs leading-5 text-[#68758a]">
        <span className="font-bold">{copy.formatTitle}. </span>
        {copy.formatBody}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? copy.loadingTitle : copy.submit}
        </Button>
        <SampleControls
          onLoadSample={onLoadSample}
          onReplace={onReplace}
          onReset={onReset}
          pending={pending}
        />
      </div>
    </form>
  );
}
