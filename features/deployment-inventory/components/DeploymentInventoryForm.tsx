"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy } from "@/features/deployment-inventory/copy";
import { sampleJson } from "@/features/deployment-inventory/fixtures/records.fixture";
import { containsSecretKey } from "@/features/deployment-inventory/schema";

export function DeploymentInventoryForm({
  onSubmitText,
  onSubmitFile,
  onReset,
  pending,
  invalid
}: {
  onSubmitText: (value: string, fromSample: boolean) => void;
  onSubmitFile: (file: File) => void;
  onReset: () => void;
  pending: boolean;
  invalid: boolean;
}) {
  const [value, setValue] = useState("");
  const [fromSample, setFromSample] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitted = value;
    // Clear a secret seed from the field immediately; the hook still rejects it
    // and the seed is never written into result state.
    if (containsSecretKey(submitted)) {
      setValue("");
      setFromSample(false);
    }
    onSubmitText(submitted, fromSample);
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onSubmitFile(file);
  }

  function handleLoadSample() {
    setValue(sampleJson);
    setFromSample(true);
  }

  function handleReset() {
    setValue("");
    setFromSample(false);
    if (fileInput.current) fileInput.current.value = "";
    onReset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label={copy.formLabel} hint={copy.formHint}>
        {({ inputId, describedBy }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setFromSample(false);
            }}
            placeholder={copy.formPlaceholder}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            rows={12}
            className="text-xs"
          />
        )}
      </Field>

      <Field label={copy.fileLabel} hint={copy.fileHint}>
        {({ inputId, describedBy }) => (
          <input
            ref={fileInput}
            id={inputId}
            aria-describedby={describedBy}
            type="file"
            accept=".json,application/json,text/plain"
            onChange={handleFile}
            className="block w-full text-sm text-[#4e5c73] file:mr-3 file:min-h-9 file:rounded-md file:border file:border-black/10 file:bg-[#d9f4ff] file:px-3 file:py-1 file:text-xs file:font-extrabold file:text-[#172033]"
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
