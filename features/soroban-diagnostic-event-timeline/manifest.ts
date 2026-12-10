import { Activity } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "soroban-diagnostic-event-timeline",
  title: "Soroban Diagnostic Event Timeline",
  description:
    "Decode recorded Soroban simulation or transaction diagnostic-event bundles into an ordered timeline distinguishing diagnostic evidence from committed contract events.",
  character:
    "A flight-data reader separates cockpit telemetry from confirmed black-box commits before anyone reconstructs the flight.",
  category: "soroban",
  status: "working",
  icon: Activity,
  networks: [],
  offline: true,
  keywords: [
    "soroban",
    "diagnostic",
    "events",
    "contract",
    "simulation",
    "scval",
    "xdr",
    "timeline"
  ]
};
