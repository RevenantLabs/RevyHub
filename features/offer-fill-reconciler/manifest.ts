import { GitMerge } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "offer-fill-reconciler",
  title: "Offer Fill Evidence Reconciler",
  description:
    "Reconcile a single Stellar offer ID across bounded Horizon operations, effects, and trades without conflating cancellations with full fills.",
  character:
    "A trade clerk checks every ticket stub against the blotter before calling an order settled.",
  category: "assets",
  status: "working",
  icon: GitMerge,
  networks: [],
  offline: true,
  keywords: [
    "offer",
    "trade",
    "effects",
    "horizon",
    "partial fill",
    "reconcile",
    "orderbook",
    "assets"
  ]
};
