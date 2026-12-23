"use client";
import { useRef, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { copy } from "@/features/ledger-continuity/copy";
import { sampleText } from "@/features/ledger-continuity/fixtures/ledgerContinuity.fixture";
import { MAX_INPUT_BYTES } from "@/features/ledger-continuity/types";
export function LedgerContinuityForm({ raw, setRaw, onSubmit, onReset, onTooLarge, error, pending, onReadError }: { raw: string; setRaw: (raw: string) => void; onSubmit: () => void; onReset: () => void; onTooLarge: () => void; onReadError: () => void; error?: string; pending: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const loadVersion = useRef(0);
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSubmit(); }
  async function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const version = ++loadVersion.current;
    setRaw("");
    if (file.size > MAX_INPUT_BYTES) { onTooLarge(); return; }
    try {
      const text = await file.text();
      if (version === loadVersion.current) setRaw(text);
    } catch {
      if (version === loadVersion.current) onReadError();
    }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  }
  function reset() { loadVersion.current++; if (fileRef.current) fileRef.current.value = ""; setRaw(""); onReset(); }
  return <form className="space-y-4" onSubmit={submit} noValidate>
    <Field label={copy.formLabel} hint={copy.formHint} error={error}>
      {({ inputId, describedBy, invalid }) => <textarea id={inputId} aria-describedby={describedBy} aria-invalid={invalid} value={raw} onChange={(event) => { loadVersion.current++; setRaw(event.target.value); }} rows={10} spellCheck={false} className="w-full rounded-md border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 focus-visible:outline-2 focus-visible:outline-[#47a8c7]" />}
    </Field>
    {raw === sampleText && <p className="rounded border border-sky-200 bg-sky-50 p-3 text-sm">{copy.sampleNote}</p>}
    <label className="block text-sm font-bold text-[#172033]" htmlFor="ledger-continuity-file">{copy.fileLabel}</label>
    <input id="ledger-continuity-file" ref={fileRef} type="file" accept=".json,application/json,text/plain" onChange={loadFile} className="block w-full text-sm" />
    <div className="flex flex-wrap gap-3">
      <Button type="button" variant="secondary" onClick={() => { loadVersion.current++; setRaw(sampleText); }}>{copy.sample}</Button>
      <Button type="submit" disabled={pending}>{pending ? copy.loading : copy.analyze}</Button>
      <Button type="button" variant="ghost" onClick={reset}>{copy.reset}</Button>
    </div>
  </form>;
}
