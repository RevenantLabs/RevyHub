/**
 * End-to-end specification for Simulation Return Value Comparison.
 *
 * Covers the annotated sample, invalid JSON, correction after that failure,
 * and reset without retaining the previous result.
 */
export const spec = {
  route: "/tools/return-value-diff",
  steps: [
    { action: "visit", target: "/tools/return-value-diff" },
    { action: "expect", target: "heading", value: "Simulation Return Value Comparison" },
    { action: "expect", target: "text", value: "No return values compared yet" },

    { action: "click", target: "Compare return values" },
    { action: "expect", target: "alert" },

    { action: "fill", target: "Before simulation capture", value: "{ not json" },
    { action: "fill", target: "After simulation capture", value: '{ "scvU32": "42" }' },
    { action: "click", target: "Compare return values" },
    { action: "expect", target: "alert" },

    { action: "click", target: "Load annotated sample" },
    { action: "click", target: "Compare return values" },
    { action: "expect", target: "status", value: "The return values differ" },
    { action: "expect", target: "text", value: "Type changed" },
    { action: "expect", target: "text", value: "i32" },
    { action: "expect", target: "text", value: "u32" },

    { action: "click", target: "Reset" },
    { action: "expect", target: "text", value: "No return values compared yet" },
    { action: "expectNotVisible", target: "text", value: "The return values differ" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
