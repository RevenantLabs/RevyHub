"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy } from "@/features/settlement-delay/copy";

export function SettlementDelayForm({
  onSubmitText,
  onSubmitFile,
  onLoadSample,
  onReset,
  busy,
  sampleText
}: {
  onSubmitText: (value: string, source?: "text" | "sample") => void;
  onSubmitFile: (file: File) => void;
  onLoadSample: () => void;
  onReset: () => void;
  busy: boolean;
  sampleText: string;
}) {
  const [value, setValue] = useState("");
  const [loadedSample, setLoadedSample] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmitText(value, loadedSample && value === sampleText ? "sample" : "text");
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      setLoadedSample(false);
      onSubmitFile(file);
    }
  }

  function handleLoadSample() {
    setValue(sampleText);
    setLoadedSample(true);
    onLoadSample();
  }

  function handleReset() {
    setValue("");
    setLoadedSample(false);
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
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setLoadedSample(event.target.value === sampleText);
            }}
            placeholder={copy.formPlaceholder}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            rows={10}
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
        <Button type="submit" disabled={busy}>
          {copy.submit}
        </Button>
        <Button type="button" variant="secondary" onClick={handleLoadSample} disabled={busy}>
          {copy.loadSample}
        </Button>
        <Button type="button" variant="secondary" onClick={handleReset}>
          {copy.reset}
        </Button>
      </div>
    </form>
  );
}
