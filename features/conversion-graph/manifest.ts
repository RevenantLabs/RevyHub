import { GitBranch } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "conversion-graph",
  title: "Asset Conversion Route Graph",
  description:
    "Build a directed conversion graph from pasted order book and pool snapshots, then list simple candidate routes within a hop limit. Edges record venue and snapshot provenance; they do not claim executable liquidity or a price.",
  character: "Trace public snapshots, never invent a fill.",
  category: "assets",
  status: "beta",
  icon: GitBranch,
  networks: [],
  offline: true,
  keywords: ["conversion", "route", "graph", "order book", "pool", "assets"]
};
