"use client";

import { useState } from "react";
import { Card } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { PoolPriceBoundsEmptyState } from "@/features/pool-price-bounds/components/PoolPriceBoundsEmptyState";
import { PoolPriceBoundsForm } from "@/features/pool-price-bounds/components/PoolPriceBoundsForm";
import { PoolPriceBoundsResult } from "@/features/pool-price-bounds/components/PoolPriceBoundsResult";
import { SampleControls } from "@/features/pool-price-bounds/components/SampleControls";
import { ValidationIssues } from "@/features/pool-price-bounds/components/ValidationIssues";
import { copy } from "@/features/pool-price-bounds/copy";
import { annotatedSampleJson } from "@/features/pool-price-bounds/fixtures/annotated-sample.fixture";
import { usePoolPriceBounds } from "@/features/pool-price-bounds/hooks/usePoolPriceBounds";
import { containsSecretMaterial } from "@/features/pool-price-bounds/lib/secret-guard";

export function PoolPriceBoundsPanel() {
  const { state, submit, reset, redactions } = usePoolPriceBounds();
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
          <PoolPriceBoundsForm
            key={redactions}
            value={documentText}
            onChange={handleChange}
            onSubmit={handleSubmit}
            pending={state.status === "loading"}
          />
        </div>
      </Card>

      {state.status === "loading" ? (
        <StatusMessage type="info" title={copy.processing} />
      ) : null}

      {state.status === "error" ? <ValidationIssues failure={state.failure} /> : null}

      {state.status === "empty" ? (
        <StatusMessage
          type="warning"
          title={copy.emptyResultTitle}
          description={copy.emptyResultDescription}
        />
      ) : null}

      {state.status === "success" || state.status === "incomplete" ? (
        <PoolPriceBoundsResult result={state.result} />
      ) : null}

      {state.status === "idle" ? <PoolPriceBoundsEmptyState /> : null}
    </div>
  );
}
