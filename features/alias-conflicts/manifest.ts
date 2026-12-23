import { BookUser } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "alias-conflicts",
  title: "Account Alias Conflict Detector",
  description: "Compare two local Stellar address books for alias collisions and alternate labels.",
  character: "Two ledgers meet; each name points to a destination you can inspect.",
  category: "accounts",
  status: "working",
  icon: BookUser,
  networks: [],
  keywords: ["address book", "alias", "contacts", "muxed", "offline"]
};
