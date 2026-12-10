import { Scale } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "sponsorship-transfer-impact-auditor",
  title: "Sponsorship Transfer Impact Auditor",
  description:
    "Compare sponsorship assignments in two ledger snapshots and attribute reserve-unit and XLM changes using the supplied base reserve.",
  character:
    "A reserve auditor lays two ledger snapshots side by side and traces every sponsored entry to the account holding the bill.",
  category: "accounts",
  status: "working",
  icon: Scale,
  networks: [],
  offline: true,
  keywords: [
    "sponsorship",
    "reserve",
    "base reserve",
    "ledger entry",
    "signer sponsoring",
    "transfer",
    "xdr",
    "snapshot"
  ]
};
