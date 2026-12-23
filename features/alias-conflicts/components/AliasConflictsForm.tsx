"use client";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Textarea } from "@/core/ui/Input";
import { copy } from "@/features/alias-conflicts/copy";
import { sampleFirst, sampleSecond } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";
import { MAX_EXPORT_CHARS } from "@/features/alias-conflicts/lib/contact-identity";
import type { RawAliasInput } from "@/features/alias-conflicts/schema";
import type { AliasErrorCode, AliasErrorDetail } from "@/features/alias-conflicts/types";

export function AliasConflictsForm({ onSubmit, onChange, error, pending }: { onSubmit: (raw: RawAliasInput) => AliasErrorCode | null; onChange: () => void; error?: { code: AliasErrorCode; detail?: AliasErrorDetail }; pending: boolean }) {
  const [raw, setRaw] = useState<RawAliasInput>({ first: "", second: "" });
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const generation = useRef(0);
  function change(side: keyof RawAliasInput, value: string) { generation.current++; setRaw((previous) => ({ ...previous, [side]: value })); setFileError(null); onChange(); }
  async function readFile(side: keyof RawAliasInput, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const current = ++generation.current;
    setRaw((previous) => ({ ...previous, [side]: "" }));
    onChange();
    const label = side === "first" ? copy.firstLabel : copy.secondLabel;
    if (file.size > MAX_EXPORT_CHARS) { setFileError(`${label}: ${copy.fileTooLarge}`); return; }
    try { const contents = await file.text(); if (generation.current === current) change(side, contents); }
    catch { if (generation.current === current) setFileError(`${label}: ${copy.fileReadFailed}`); }
  }
  function loadSample() { generation.current++; setRaw({ first: sampleFirst, second: sampleSecond }); setFileError(null); setFileKey((key) => key + 1); onChange(); }
  function reset() { generation.current++; setRaw({ first: "", second: "" }); setFileError(null); setFileKey((key) => key + 1); onChange(); }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = onSubmit(raw);
    if (code === "secret_key" || code === "too_large") { generation.current++; setRaw({ first: "", second: "" }); setFileKey((key) => key + 1); }
  }
  return <form onSubmit={submit} className="space-y-4" noValidate>
    {(["first", "second"] as const).map((side, index) => <Field key={side} label={index === 0 ? copy.firstLabel : copy.secondLabel} hint={copy.inputHint}>
      {({ inputId, describedBy, invalid }) => <>
        <Textarea id={inputId} aria-describedby={[describedBy, error?.detail?.source === index + 1 ? "alias-error" : null].filter(Boolean).join(" ")} aria-invalid={invalid || error?.detail?.source === index + 1} value={raw[side]} onChange={(event) => change(side, event.target.value)} rows={9} spellCheck={false} autoComplete="off" />
        <input key={fileKey} type="file" accept=".json,application/json" aria-label={`${copy.chooseFile} ${index + 1}`} onChange={(event) => { void readFile(side, event); }} className="mt-2 block max-w-full text-sm" />
      </>}
    </Field>)}
    {fileError ? <p role="alert" className="text-sm text-red-700">{fileError}</p> : null}
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={pending}>{pending ? copy.working : copy.submit}</Button>
      <Button type="button" onClick={loadSample}>{copy.sample}</Button>
      <Button type="button" onClick={reset}>{copy.reset}</Button>
    </div>
  </form>;
}
