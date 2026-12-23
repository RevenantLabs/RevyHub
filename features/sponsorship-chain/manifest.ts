import { GitBranch } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";
export const manifest: FeatureManifest = {
  slug: "sponsorship-chain",
  title: "Sponsorship Chain Validator",
  description: "Pair begin and end sponsorship operations in a decoded transaction.",
  character: "Follow each sponsor's handoff before the transaction is reviewed.",
  category: "accounts",
  status: "working",
  icon: GitBranch,
  networks: [],
  offline: true,
  keywords: ["sponsorship", "operation", "account", "transaction", "offline"]
};
