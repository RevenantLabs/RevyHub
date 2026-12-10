import { Gauge } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "ttl-extension-cost-comparator",
  title: "TTL Extension Simulation Cost Comparator",
  description:
    "Compare two recorded extendFootprintTtl simulation runs, footprint key sets, CPU/read/write resource metrics, and exact BigInt resource fees.",
  character:
    "An operations engineer lays two testbed telemetry sheets side by side before choosing a ledger horizon.",
  category: "soroban",
  status: "working",
  icon: Gauge,
  networks: [],
  offline: true,
  keywords: [
    "soroban",
    "ttl",
    "extend footprint",
    "simulation",
    "resource fee",
    "footprint",
    "cpu instructions"
  ]
};
