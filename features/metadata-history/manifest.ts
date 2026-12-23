import { History } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "metadata-history",
  title: "Asset Metadata Revision History",
  description:
    "Compare dated stellar.toml currency exports for one asset and show field-level changes to names, descriptions, icons and status without fetching any URL.",
  character: "A careful clerk lines up old pamphlets and notes which lines changed.",
  category: "assets",
  status: "beta",
  icon: History,
  networks: [],
  offline: true,
  keywords: ["stellar.toml", "metadata", "currency", "revision", "offline", "sep-1"]
};
