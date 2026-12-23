import { Scale } from "lucide-react";
import type { FeatureManifest } from "@/core/registry/types";

export const manifest: FeatureManifest = {
  slug: "pool-price-bounds",
  title: "Pool Deposit Price Bounds Review",
  description:
    "Compare a decoded liquidity pool deposit with a pasted pool snapshot and explain whether the reserve ratio sits inside the submitted price bounds.",
  character: "A careful clerk lines the deposit slip up with the pool card and measures the gap to each bound.",
  category: "assets",
  status: "beta",
  icon: Scale,
  networks: [],
  offline: true,
  keywords: ["liquidity pool", "deposit", "price bounds", "minPrice", "maxPrice", "offline"]
};
