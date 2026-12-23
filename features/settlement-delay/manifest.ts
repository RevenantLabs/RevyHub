import { Timer } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "settlement-delay",
  title: "Payment Settlement Delay Distribution",
  description:
    "Join timestamped payment submissions to ledger confirmations and report first-attempt and last-attempt delays with nearest-rank percentiles.",
  character: "A patient clerk lines every retry up against the ledger before quoting a delay.",
  category: "payments",
  status: "working",
  icon: Timer,
  networks: [],
  offline: true,
  keywords: [
    "settlement",
    "delay",
    "latency",
    "percentile",
    "payments",
    "confirmation",
    "retry",
    "support"
  ]
};
