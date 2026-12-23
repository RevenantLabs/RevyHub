import { ListRestart } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";
export const manifest: FeatureManifest = {
  slug: "checkpoint-recovery", title: "Indexer Checkpoint Recovery Plan", category: "network",
  description: "Plan bounded offline replay from per-stream checkpoints, a target ledger and an explicit retention window.",
  character: "Check the gap before you replay.", status: "beta", icon: ListRestart,
  networks: [], offline: true, keywords: ["indexer", "checkpoint", "recovery", "ledger", "batch"]
};
