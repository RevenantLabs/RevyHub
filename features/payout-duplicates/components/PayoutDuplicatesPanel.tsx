"use client";

import { useState } from "react";
import { Card } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { PayoutDuplicatesEmptyState } from "@/features/payout-duplicates/components/PayoutDuplicatesEmptyState";
import { PayoutDuplicatesForm } from "@/features/payout-duplicates/components/PayoutDuplicatesForm";
import { PayoutDuplicatesResult } from "@/features/payout-duplicates/components/PayoutDuplicatesResult";
import { SampleControls } from "@/features/payout-duplicates/components/SampleControls";
import { ValidationIssues } from "@/features/payout-duplicates/components/ValidationIssues";
import { copy } from "@/features/payout-duplicates/copy";
import { annotatedSampleJson } from "@/features/payout-duplicates/fixtures/annotated-sample.fixture";
import { usePayoutDuplicates } from "@/features/payout-duplicates/hooks/usePayoutDuplicates";
import { containsSecretMaterial } from "@/features/payout-duplicates/lib/secret-guard";

export function PayoutDuplicatesPanel() {
  const { state, submit, reset, redactions } = usePayoutDuplicates();
  const [documentText, setDocumentText] = useState("");
  const [sampleLoaded, setSampleLoaded] = useState(false);

  function handleReset() {
    reset();
    setDocumentText("");
    setSampleLoaded(false);
  }

  function handleLoadSample() {
    reset();
    setDocumentText(annotatedSampleJson);
    setSampleLoaded(true);
  }

  function handleChange(value: string) {
    setDocumentText(value);
    if (sampleLoaded && value !== annotatedSampleJson) setSampleLoaded(false);
  }

  function handleSubmit(value: string) {
    if (containsSecretMaterial(value)) {
      setDocumentText("");
      setSampleLoaded(false);
    }
    void submit(value);
  }

  return (
    <div className="space-y-5">
      <Card>
        <div className="space-y-4">
          <SampleControls
            sampleLoaded={sampleLoaded}
            onLoadSample={handleLoadSample}
            onReset={handleReset}
          />
          <PayoutDuplicatesForm
            key={redactions}
            value={documentText}
            onChange={handleChange}
            onSubmit={handleSubmit}
            pending={state.status === "loading"}
          />
        </div>
      </Card>

      {state.status === "loading" ? <StatusMessage type="info" title={copy.processing} /> : null}

      {state.status === "error" ? <ValidationIssues failure={state.failure} /> : null}

      {state.status === "empty" ? (
        <StatusMessage
          type="warning"
          title={copy.emptyResultTitle}
          description={copy.emptyResultDescription}
        />
      ) : null}

      {state.status === "incomplete" ? (
        <StatusMessage
          type="warning"
          title={copy.incompleteTitle}
          description={copy.incompleteDescription}
        />
      ) : null}

      {state.status === "success" ? <PayoutDuplicatesResult result={state.result} /> : null}

      {state.status === "idle" ? <PayoutDuplicatesEmptyState /> : null}
    </div>
  );
}
