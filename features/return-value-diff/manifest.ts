import { GitCompareArrows } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "return-value-diff",
  title: "Simulation Return Value Comparison",
  description:
    "Compare two captured Soroban simulation return values offline, decoding typed ScVal trees and reporting signedness, collection paths and failed versus empty runs.",
  character: "A clerk lays two receipts side by side and circles only the figures that changed type or value.",
  category: "soroban",
  status: "beta",
  icon: GitCompareArrows,
  networks: [],
  offline: true,
  keywords: [
    "soroban",
    "simulation",
    "scval",
    "return value",
    "retval",
    "diff",
    "compare",
    "xdr"
  ]
};
