import { Receipt } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "fee-payer-statement",
  title: "Fee Payer Spend Statement",
  description:
    "Total the network fees a sponsor actually paid across classic and fee-bump transactions, grouped by payer and UTC day.",
  character: "I count what the ledger charged, once, to the account that paid.",
  category: "transactions",
  status: "working",
  icon: Receipt,
  networks: [],
  offline: true,
  keywords: [
    "fee",
    "payer",
    "sponsor",
    "fee bump",
    "stroops",
    "statement",
    "utc"
  ]
};
