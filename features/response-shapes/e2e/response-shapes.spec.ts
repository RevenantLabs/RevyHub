/**
 * End-to-end specification for the Horizon Response Shape Comparator.
 *
 * Documented as executable steps so the journey is reviewable even before a
 * browser runner is wired into CI. Sample text refers to
 * `fixtures/responseShapes.fixture.ts`.
 */
export const spec = {
  route: "/tools/response-shapes",
  steps: [
    { action: "visit", target: "/tools/response-shapes" },
    { action: "expect", target: "heading", value: "Horizon Response Shape Comparator" },
    { action: "expect", target: "text", value: "No response shapes compared yet" },
    { action: "expect", target: "text", value: "Expected output for the annotated sample" },

    { action: "click", target: "Load annotated sample" },
    { action: "click", target: "Compare response shapes" },
    { action: "expect", target: "status", value: "Evidence is incomplete" },
    { action: "click", target: "Comparison" },
    { action: "expect", target: "text", value: "paging_token" },
    { action: "expect", target: "text", value: "home_domain" },
    { action: "expect", target: "text", value: "signers[].weight" },
    { action: "expect", target: "text", value: "not a guaranteed breaking change" },

    { action: "click", target: "Sampling" },
    { action: "expect", target: "text", value: "balances[].asset_type" },

    // Correction after invalid input.
    { action: "fill", target: "Horizon response samples", value: "{ not json" },
    { action: "click", target: "Compare response shapes" },
    { action: "expect", target: "alert", value: "That text is not readable JSON" },
    { action: "fill", target: "Horizon response samples", value: "<annotatedSampleText>" },
    { action: "click", target: "Compare response shapes" },
    { action: "expect", target: "status", value: "Evidence is incomplete" },

    { action: "click", target: "Reset" },
    { action: "expect", target: "text", value: "No response shapes compared yet" },
    { action: "expectNotVisible", target: "text", value: "paging_token" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
