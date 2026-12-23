import { HardDrive } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "storage-trends",
  title: "Contract Storage Size Trends",
  description:
    "Compare ordered offline exports of encoded Soroban ledger entries and report per-snapshot storage bytes, resized keys and the largest growth contributors.",
  character: "A clerk stacks the contract's ledgers in date order and marks which drawers grew.",
  category: "soroban",
  status: "beta",
  icon: HardDrive,
  networks: [],
  offline: true,
  keywords: [
    "soroban",
    "storage",
    "ledger entry",
    "encoded bytes",
    "durability",
    "growth",
    "rent",
    "snapshot"
  ]
};
