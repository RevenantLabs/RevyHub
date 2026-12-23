import { Users } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "recipient-readiness",
  title: "Direct Payment Readiness Review",
  description:
    "Explain why a batch of recipients may be unable to receive one issued asset, using only the account snapshots you paste.",
  character: "A careful teller checks every destination's trustline before anyone reaches for a wallet.",
  category: "payments",
  status: "beta",
  icon: Users,
  networks: [],
  offline: true,
  keywords: [
    "payments",
    "recipients",
    "trustline",
    "capacity",
    "authorization",
    "snapshots",
    "readiness"
  ]
};
