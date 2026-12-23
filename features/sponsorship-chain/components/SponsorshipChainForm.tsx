"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy } from "@/features/sponsorship-chain/copy";
import { sampleJson } from "@/features/sponsorship-chain/sample";
import { MAX_INPUT_CHARS } from "@/features/sponsorship-chain/schema";
export function SponsorshipChainForm({ onSubmit, onReset, pending }: { onSubmit: (value: string) => void; onReset: () => void; pending: boolean }) {
  const [value, setValue] = useState("");
  const [fileError, setFileError] = useState(false);
  function change(next: string) { setValue(next); setFileError(false); onReset(); }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSubmit(value); }
  async function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    onReset();
    if (file.size > MAX_INPUT_CHARS * 4) { setFileError(true); setValue(""); return; }
    const text = await file.text();
    if (text.length > MAX_INPUT_CHARS) { setFileError(true); setValue(""); return; }
    change(text);
  }
  return <form onSubmit={submit} className="space-y-4" noValidate>
    <Field label={copy.formLabel} hint={copy.formHint} error={fileError ? copy.fileTooLarge : null}>
      {({ inputId, describedBy, invalid }) => <Textarea id={inputId} aria-describedby={describedBy} aria-invalid={invalid} value={value} onChange={(event) => change(event.target.value)} rows={11} spellCheck={false} autoComplete="off" />}
    </Field>
    <p className="text-sm text-[#4e5c73]">{copy.sampleNote}</p>
    <div className="flex flex-wrap gap-2">
      <Button type="button" onClick={() => change(sampleJson)}>{copy.loadSample}</Button>
      <label className="cursor-pointer rounded border px-3 py-2 text-sm font-semibold text-[#172033] focus-within:outline focus-within:outline-2">
        {copy.chooseFile}<input type="file" accept=".json,application/json" onChange={loadFile} className="sr-only" aria-label={copy.chooseFile} />
      </label>
      <Button type="submit" disabled={pending}>{pending ? copy.pending : copy.submit}</Button>
      <Button type="button" onClick={() => change("")}>{copy.clear}</Button>
    </div>
  </form>;
}
