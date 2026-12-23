"use client";
import { useRef, useState } from "react";
import { Button, Field } from "@/core/ui";
import { copy } from "../copy";
import { sampleInput } from "../fixtures/checkpointRecovery.fixture";
import { MAX_FILE_BYTES, MAX_INPUT } from "../lib/limits";
import { containsSensitiveInput } from "../lib/input-guards";
export function CheckpointRecoveryForm({ onSubmit, onEdit, pending }: { onSubmit: (raw: string) => void; onEdit: () => void; pending: boolean }) {
  const [value, setValue] = useState("");
  const [localError, setLocalError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const fileGeneration = useRef(0);
  function replace(next: string) {
    fileGeneration.current++;
    onEdit();
    if (next.length > MAX_INPUT) { setValue(""); setLocalError(copy.tooLargeFile); return; }
    if (containsSensitiveInput(next)) { setValue(""); setLocalError(copy.rejected); return; }
    setLocalError(""); setValue(next);
  }
  async function load(file: File | undefined) {
    if (!file) return;
    const id = ++fileGeneration.current;
    onEdit(); setValue(""); setLocalError("");
    if (file.size > MAX_FILE_BYTES) { setLocalError(copy.tooLargeFile); return; }
    try { const text = await file.text(); if (id === fileGeneration.current) replace(text); }
    catch { if (id === fileGeneration.current) setLocalError(copy.readError); }
  }
  function reset() { fileGeneration.current++; setValue(""); setLocalError(""); if (fileRef.current) fileRef.current.value = ""; onEdit(); }
  return <form className="space-y-4" onSubmit={event => { event.preventDefault(); if (!localError) onSubmit(value); }}>
    <Field label={copy.formLabel} hint={copy.formHint}>{({ inputId, describedBy }) => <textarea id={inputId} aria-describedby={describedBy} value={value} onChange={event => replace(event.target.value)} rows={12} autoComplete="off" spellCheck={false} className="w-full rounded border p-2 font-mono text-sm" />}</Field>
    <Field label={copy.fileLabel}>{({ inputId }) => <input ref={fileRef} id={inputId} type="file" accept=".json,application/json,text/plain" onChange={event => { void load(event.target.files?.[0]); }} className="block w-full text-sm" />}</Field>
    {localError && <p role="alert">{localError}</p>}
    <div className="flex flex-wrap gap-2"><Button type="button" variant="secondary" onClick={() => replace(sampleInput)}>{copy.sample}</Button><Button type="submit" disabled={pending || Boolean(localError)}>{pending ? copy.loading : copy.submit}</Button><Button type="button" variant="secondary" onClick={reset}>{copy.reset}</Button></div>
  </form>;
}
