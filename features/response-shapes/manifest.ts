import { GitCompare } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "response-shapes",
  title: "Horizon Response Shape Comparator",
  description:
    "Compare two sets of Horizon JSON responses locally and review newly observed, absent, nullable and type-changing fields without treating a sample as a guaranteed breaking change.",
  character: "A cartographer overlays two harbour charts and marks every sounding that moved.",
  category: "developer",
  status: "beta",
  icon: GitCompare,
  networks: [],
  offline: true,
  keywords: [
    "horizon",
    "json",
    "response",
    "shape",
    "schema",
    "diff",
    "nullable",
    "offline"
  ]
};
