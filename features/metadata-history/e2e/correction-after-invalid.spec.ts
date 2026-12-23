/**
 * Browser journey: reject invalid input, then correct it with the sample.
 */
export const correctionAfterInvalid = {
  route: "/tools/metadata-history",
  steps: [
    { action: "visit", target: "/tools/metadata-history" },
    { action: "fill", target: "Dated currency exports", value: "not-json" },
    { action: "click", target: "submit" },
    { action: "expect", target: "alert" },
    { action: "click", target: "Replace with my input" },
    { action: "click", target: "Load sample" },
    { action: "expect", target: "text", value: "Normalized snapshots" }
  ]
} as const;
