import { CopyCheck } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "payout-duplicates",
  title: "Bulk Payout Duplicate Review",
  description:
    "Compare two pasted payment batches offline, pair exact retries one to one, and keep reference conflicts apart from intentionally repeated payments.",
  character: "A careful clerk lines two payout sheets up and circles every retry without striking a row.",
  category: "payments",
  status: "beta",
  icon: CopyCheck,
  networks: [],
  offline: true,
  keywords: ["payout", "duplicate", "retry", "batch", "muxed", "offline"]
};
