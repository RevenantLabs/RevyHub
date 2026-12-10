"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/core/ui/Button";
import { Field } from "@/core/ui/Field";
import { Input, Textarea } from "@/core/ui/Input";
import { copy } from "@/features/offer-fill-reconciler/copy";
import {
  BOUNDARY_BUYING_ASSET,
  BOUNDARY_OFFER_ID,
  BOUNDARY_SELLING_ASSET,
  boundaryCancelBundle,
} from "@/features/offer-fill-reconciler/fixtures/boundary.fixture";
import {
  NORMAL_BUYING_ASSET,
  NORMAL_OFFER_ID,
  NORMAL_SELLING_ASSET,
  normalEvidenceBundle,
} from "@/features/offer-fill-reconciler/fixtures/normal.fixture";
import type { RawOfferReconcileInput } from "@/features/offer-fill-reconciler/types";

export function OfferFillReconcilerForm({
  onSubmit,
  disabled = false,
}: {
  onSubmit: (input: RawOfferReconcileInput) => void;
  disabled?: boolean;
}) {
  const [offerId, setOfferId] = useState("");
  const [sellingAsset, setSellingAsset] = useState("");
  const [buyingAsset, setBuyingAsset] = useState("");
  const [evidenceJson, setEvidenceJson] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ offerId, sellingAsset, buyingAsset, evidenceJson });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setOfferId(NORMAL_OFFER_ID);
            setSellingAsset(NORMAL_SELLING_ASSET);
            setBuyingAsset(NORMAL_BUYING_ASSET);
            setEvidenceJson(normalEvidenceBundle);
          }}
        >
          {copy.loadNormalExample}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setOfferId(BOUNDARY_OFFER_ID);
            setSellingAsset(BOUNDARY_SELLING_ASSET);
            setBuyingAsset(BOUNDARY_BUYING_ASSET);
            setEvidenceJson(boundaryCancelBundle);
          }}
        >
          {copy.loadBoundaryExample}
        </Button>
      </div>

      <Field label={copy.offerIdLabel} hint={copy.offerIdHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Input
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={offerId}
            onChange={(e) => setOfferId(e.target.value)}
            autoComplete="off"
          />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={copy.sellingAssetLabel} hint={copy.sellingAssetHint} required>
          {({ inputId, describedBy, invalid, required }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              required={required}
              value={sellingAsset}
              onChange={(e) => setSellingAsset(e.target.value)}
              autoComplete="off"
            />
          )}
        </Field>
        <Field label={copy.buyingAssetLabel} hint={copy.buyingAssetHint} required>
          {({ inputId, describedBy, invalid, required }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              required={required}
              value={buyingAsset}
              onChange={(e) => setBuyingAsset(e.target.value)}
              autoComplete="off"
            />
          )}
        </Field>
      </div>

      <Field label={copy.evidenceLabel} hint={copy.evidenceHint} required>
        {({ inputId, describedBy, invalid, required }) => (
          <Textarea
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            required={required}
            value={evidenceJson}
            onChange={(e) => setEvidenceJson(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            rows={6}
          />
        )}
      </Field>

      <Button type="submit" disabled={disabled}>
        {copy.submit}
      </Button>
    </form>
  );
}
