"use client";

import { useState } from "react";
import { Card } from "@/core/ui/Card";
import { Skeleton } from "@/core/ui/Skeleton";
import { MetadataHistoryEmptyState } from "@/features/metadata-history/components/MetadataHistoryEmptyState";
import { MetadataHistoryForm } from "@/features/metadata-history/components/MetadataHistoryForm";
import { MetadataHistoryResult } from "@/features/metadata-history/components/MetadataHistoryResult";
import { ValidationErrors } from "@/features/metadata-history/components/ValidationErrors";
import { errorCopy } from "@/features/metadata-history/copy";
import { annotatedSampleJson } from "@/features/metadata-history/fixtures/metadataHistory.fixture";
import { useMetadataHistory } from "@/features/metadata-history/hooks/useMetadataHistory";
import { containsSecretSeed } from "@/features/metadata-history/lib/secret-scan";

export function MetadataHistoryPanel() {
  const { state, submit, reset } = useMetadataHistory();
  const [draft, setDraft] = useState("");

  function handleSubmit(raw: string) {
    submit(raw);
    if (containsSecretSeed(raw)) setDraft("");
  }

  function handleLoadSample() {
    setDraft(annotatedSampleJson);
    submit(annotatedSampleJson);
  }

  function handleReplace() {
    setDraft("");
    reset();
  }

  function handleReset() {
    setDraft("");
    reset();
  }

  const fieldError = state.status === "error" ? errorCopy[state.code].title : null;

  return (
    <div className="space-y-5">
      <Card>
        <MetadataHistoryForm
          value={draft}
          onChange={setDraft}
          onSubmit={handleSubmit}
          onLoadSample={handleLoadSample}
          onReplace={handleReplace}
          onReset={handleReset}
          pending={state.status === "loading"}
          error={fieldError}
        />
        {state.status === "error" ? (
          <div className="mt-4">
            <ValidationErrors code={state.code} detail={state.detail} />
          </div>
        ) : null}
      </Card>

      {state.status === "loading" ? <Skeleton className="h-24 w-full" /> : null}

      {state.status === "success" ? <MetadataHistoryResult result={state.result} /> : null}

      {state.status === "idle" ? <MetadataHistoryEmptyState /> : null}
    </div>
  );
}
