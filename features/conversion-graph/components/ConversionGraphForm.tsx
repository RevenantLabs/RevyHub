"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Input, Textarea } from "@/core/ui/Input";
import { SampleControls } from "@/features/conversion-graph/components/SampleControls";
import { copy, errorCopy } from "@/features/conversion-graph/copy";
import { fieldForError, formatValidationDetail } from "@/features/conversion-graph/lib/format";
import { DEFAULT_HOP_LIMIT } from "@/features/conversion-graph/lib/limits";
import { containsSecretSeed, isSecretSeed } from "@/features/conversion-graph/lib/secret-scan";
import { sampleForm } from "@/features/conversion-graph/fixtures/conversionGraph.fixture";
import type {
  ConversionGraphErrorCode,
  ConversionGraphForm as FormValues,
  ValidationDetail
} from "@/features/conversion-graph/types";

const emptyForm: FormValues = {
  snapshot: "",
  hopLimit: DEFAULT_HOP_LIMIT,
  source: "",
  destination: ""
};

export function ConversionGraphForm({
  onSubmit,
  onSubmitFile,
  onEdit,
  pending,
  errorCode,
  errorDetail
}: {
  onSubmit: (value: FormValues) => void;
  onSubmitFile: (file: File, rest: Omit<FormValues, "snapshot">) => void;
  onEdit: () => void;
  pending: boolean;
  errorCode: ConversionGraphErrorCode | null;
  errorDetail?: ValidationDetail;
}) {
  const [values, setValues] = useState<FormValues>(emptyForm);
  const fileInput = useRef<HTMLInputElement>(null);
  const errorField = errorCode ? fieldForError(errorCode) : null;
  const detailText = formatValidationDetail(errorDetail);
  const fieldMessage = errorCode
    ? `${errorCopy[errorCode].title}. ${errorCopy[errorCode].description}${
        detailText ? ` ${detailText}` : ""
      }`
    : null;

  function change<K extends keyof FormValues>(key: K, value: string) {
    onEdit();
    const secret =
      (key === "snapshot" && containsSecretSeed(value)) ||
      ((key === "source" || key === "destination") && isSecretSeed(value));
    if (secret) {
      setValues((current) => ({ ...current, [key]: "" }));
      onSubmit({ ...values, [key]: value });
      return;
    }
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(values);
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    onEdit();
    onSubmitFile(file, {
      hopLimit: values.hopLimit,
      source: values.source,
      destination: values.destination
    });
  }

  function handleReset() {
    setValues(emptyForm);
    if (fileInput.current) fileInput.current.value = "";
    onEdit();
  }

  function handleLoadSample() {
    onEdit();
    setValues(sampleForm);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <p className="text-sm leading-6 text-[#4e5c73]">{copy.replaceHint}</p>
      <Field
        label={copy.snapshotLabel}
        hint={copy.snapshotHint}
        error={errorField === "snapshot" ? fieldMessage : null}
        required
      >
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={values.snapshot}
            onChange={(event) => change("snapshot", event.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={10}
          />
        )}
      </Field>

      <div className="grid gap-4 md:grid-cols-3">
        <Field
          label={copy.hopLimitLabel}
          hint={copy.hopLimitHint}
          error={errorField === "hopLimit" ? fieldMessage : null}
          required
        >
          {({ inputId, describedBy, invalid, required }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              required={required}
              inputMode="numeric"
              value={values.hopLimit}
              onChange={(event) => change("hopLimit", event.target.value)}
              autoComplete="off"
            />
          )}
        </Field>
        <Field
          label={copy.sourceLabel}
          hint={copy.sourceHint}
          error={errorField === "source" ? fieldMessage : null}
          required
        >
          {({ inputId, describedBy, invalid, required }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              required={required}
              value={values.source}
              onChange={(event) => change("source", event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="font-mono"
            />
          )}
        </Field>
        <Field
          label={copy.destinationLabel}
          hint={copy.destinationHint}
          error={errorField === "destination" ? fieldMessage : null}
          required
        >
          {({ inputId, describedBy, invalid, required }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              required={required}
              value={values.destination}
              onChange={(event) => change("destination", event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="font-mono"
            />
          )}
        </Field>
      </div>

      <Field label={copy.fileLabel} hint={copy.fileHint} error={errorCode === "file_too_large" ? fieldMessage : null}>
        {({ inputId, describedBy, invalid }) => (
          <input
            ref={fileInput}
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            type="file"
            accept=".json,application/json,text/plain"
            onChange={handleFile}
            className="block w-full text-sm text-[#4e5c73] file:mr-3 file:min-h-9 file:rounded-md file:border file:border-black/10 file:bg-[#d9f4ff] file:px-3 file:py-1 file:text-xs file:font-extrabold file:text-[#172033]"
          />
        )}
      </Field>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? copy.loading : copy.submit}
        </Button>
        <SampleControls onLoadSample={handleLoadSample} onReset={handleReset} pending={pending} />
      </div>
    </form>
  );
}
