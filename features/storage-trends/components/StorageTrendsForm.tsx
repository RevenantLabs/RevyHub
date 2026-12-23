"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy } from "@/features/storage-trends/copy";
import { sampleJson } from "@/features/storage-trends/fixtures/storageTrends.fixture";

export function StorageTrendsForm({
  onSubmit,
  onSubmitFile,
  onReset,
  pending,
  invalid
}: {
  onSubmit: (value: string) => void;
  onSubmitFile: (file: File | null) => void;
  onReset: () => void;
  pending: boolean;
  invalid: boolean;
}) {
  const [value, setValue] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(value);
  }

  function handleReset() {
    setValue("");
    if (fileInput.current) fileInput.current.value = "";
    onReset();
  }

  function handleLoadSample() {
    setValue(sampleJson);
  }

  function handleFileChange(file: File | null) {
    if (!file) return;
    onSubmitFile(file);
    void file.text().then((text) => {
      if (
        text.trimStart().startsWith("S") ||
        text.trimStart().startsWith("s") ||
        /S[A-Z2-7]{55}/.test(text)
      ) {
        setValue("");
        return;
      }
      setValue(text);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label={copy.formLabel} hint={copy.formHint} required>
        {({ inputId, describedBy, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={10}
            className="min-h-40 w-full"
          />
        )}
      </Field>

      <Field label={copy.fileLabel} hint={copy.fileHint}>
        {({ inputId, describedBy }) => (
          <input
            ref={fileInput}
            id={inputId}
            type="file"
            accept=".json,application/json,text/plain"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            className="block w-full min-h-11 text-sm text-[#4e5c73] file:mr-3 file:min-h-9 file:rounded-md file:border file:border-black/10 file:bg-[#d9f4ff] file:px-3 file:py-1 file:text-xs file:font-extrabold file:text-[#172033]"
            onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
          />
        )}
      </Field>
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
