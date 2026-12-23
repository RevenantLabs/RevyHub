import { GitBranch } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "transaction-dependencies",
  title: "Transaction Dependency Map",
  description:
    "Read several unsigned transaction drafts and show which ones must run first, which prerequisites are still missing, and where a cycle blocks any order.",
  character: "A dispatcher lines up unsigned drafts and refuses to guess when two of them wait on each other.",
  category: "transactions",
  status: "working",
  icon: GitBranch,
  networks: [],
  offline: true,
  keywords: [
    "transactions",
    "drafts",
    "dependencies",
    "ordering",
    "trustline",
    "create account",
    "cycle"
  ]
};
