"use client";

import { useState, type FormEvent } from "react";
import { Networks } from "@stellar/stellar-sdk";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Select, Textarea } from "@/core/ui/Input";
import { copy } from "@/features/ttl-extension-cost-comparator/copy";
import {
  boundaryBaselineBundle,
  boundaryCandidateFailedBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/boundary.fixture";
import {
  normalBaselineBundle,
  normalCandidateBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/normal.fixture";
import type { RawTtlComparatorInput } from "@/features/ttl-extension-cost-comparator/types";

export function TtlExtensionCostComparatorForm({
  onSubmit,
  disabled = false,
}: {
  onSubmit: (input: RawTtlComparatorInput) => void;
  disabled?: boolean;
}) {
  const [baselineBundle, setBaselineBundle] = useState("");
  const [candidateBundle, setCandidateBundle] = useState("");
  const [networkPassphrase, setNetworkPassphrase] = useState<string>(
    Networks.TESTNET,
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit({ baselineBundle, candidateBundle, networkPassphrase });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setBaselineBundle(normalBaselineBundle);
            setCandidateBundle(normalCandidateBundle);
            setNetworkPassphrase(Networks.TESTNET);
          }}
        >
          {copy.loadNormalExample}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setBaselineBundle(boundaryBaselineBundle);
            setCandidateBundle(boundaryCandidateFailedBundle);
            setNetworkPassphrase(Networks.TESTNET);
          }}
        >
          {copy.loadBoundaryExample}
        </Button>
      </div>

      <Field label={copy.baselineLabel} hint={copy.baselineHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={baselineBundle}
            onChange={(e) => setBaselineBundle(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={5}
          />
        )}
      </Field>

      <Field label={copy.candidateLabel} hint={copy.candidateHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={candidateBundle}
            onChange={(e) => setCandidateBundle(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={5}
          />
        )}
      </Field>

      <Field label={copy.networkLabel} hint={copy.networkHint} required>
        {({ inputId, describedBy, required }) => (
          <Select
            id={inputId}
            aria-describedby={describedBy}
            required={required}
            value={networkPassphrase}
            onChange={(e) => setNetworkPassphrase(e.target.value)}
          >
            <option value={Networks.TESTNET}>Testnet</option>
            <option value={Networks.PUBLIC}>Public network</option>
            <option value={Networks.FUTURENET}>Futurenet</option>
          </Select>
        )}
      </Field>

      <Button type="submit" disabled={disabled}>
        {copy.submit}
      </Button>
    </form>
  );
}
