import { Link2 } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";
export const manifest: FeatureManifest = {
  slug: "ledger-continuity", title: "Ledger Chain Continuity Report",
  description: "Inspect local Horizon ledger header exports for duplicates, forks, missing sequences and broken previous-hash links.",
  character: "A ledger clerk traces each local link and marks every missing page.",
  category: "network", status: "working", icon: Link2, networks: [], offline: true,
  keywords: ["ledger", "continuity", "gap", "fork", "offline", "Horizon"]
};
