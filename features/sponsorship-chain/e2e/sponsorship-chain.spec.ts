export const spec = {
  route: "/tools/sponsorship-chain",
  steps: [
    { action: "visit", target: "/tools/sponsorship-chain" },
    { action: "expect", target: "heading", value: "Sponsorship Chain Validator" },
    { action: "fill", target: "Decoded transaction JSON", value: "{" },
    { action: "click", target: "Validate chain" },
    { action: "expect", target: "alert", value: "JSON could not be parsed" },
    { action: "click", target: "Load annotated sample" },
    { action: "click", target: "Validate chain" },
    { action: "expect", target: "text", value: "All sponsorship begins have matching ends" },
    { action: "expect", target: "text", value: "Other operation (shown for context)" },
    { action: "click", target: "Reset" },
    { action: "expect", target: "text", value: "No chain checked yet" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
