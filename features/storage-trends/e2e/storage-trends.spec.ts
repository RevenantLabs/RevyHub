/**
 * End-to-end specification for Contract Storage Size Trends.
 *
 * Covers correction after invalid input, the annotated sample, and reset.
 */
export const spec = {
  route: "/tools/storage-trends",
  steps: [
    { action: "visit", target: "/tools/storage-trends" },
    { action: "expect", target: "heading", value: "Contract Storage Size Trends" },
    { action: "expect", target: "text", value: "No export analysed yet" },

    { action: "click", target: "Analyse storage trends" },
    { action: "expect", target: "alert", value: "Paste an export first" },

    { action: "fill", target: "Encoded ledger export", value: "{ not json" },
    { action: "click", target: "Analyse storage trends" },
    { action: "expect", target: "alert", value: "That text is not JSON" },

    { action: "click", target: "Load sample" },
    { action: "click", target: "Analyse storage trends" },
    { action: "expect", target: "text", value: "Per-snapshot encoded bytes" },
    { action: "expect", target: "text", value: "Resized" },
    { action: "expect", target: "text", value: "Newly observed" },
    { action: "expect", target: "text", value: "Rent estimate" },

    { action: "fill", target: "Encoded ledger export", value: "<missingPageJson>" },
    { action: "click", target: "Analyse storage trends" },
    { action: "expect", target: "status", value: "Evidence is incomplete" },
    { action: "expect", target: "text", value: "Unknown absence" },
    { action: "expectNotVisible", target: "text", value: "Removed" },

    { action: "click", target: "Reset" },
    { action: "expect", target: "text", value: "No export analysed yet" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
