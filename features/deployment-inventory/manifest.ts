import { Boxes } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "deployment-inventory",
  title: "Contract Deployment Inventory",
  description:
    "Index decoded contract creations and Wasm installations for one network, then show shared code, missing installation links and conflicting records — without contacting the network.",
  character: "A registrar lines every contract up beside the code it was born with and the code it runs today.",
  category: "soroban",
  status: "beta",
  icon: Boxes,
  networks: [],
  offline: true,
  keywords: [
    "soroban",
    "deployment",
    "inventory",
    "wasm",
    "contract",
    "installation",
    "reuse",
    "native asset"
  ]
};
