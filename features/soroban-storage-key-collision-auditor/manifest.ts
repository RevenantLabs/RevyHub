import { KeyRound } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "soroban-storage-key-collision-auditor",
  title: "Soroban Storage Key Collision Auditor",
  description:
    "Canonicalize bounded Soroban LedgerKey XDR or typed storage-key batches to detect collisions while preserving contract and durability namespaces.",
  character:
    "A registrar checks canonical binary stamps rather than handwritten labels so two keys never share a drawer by mistake.",
  category: "soroban",
  status: "working",
  icon: KeyRound,
  networks: [],
  offline: true,
  keywords: [
    "soroban",
    "ledger key",
    "storage",
    "collision",
    "scval",
    "durability",
    "persistent",
    "temporary"
  ]
};
