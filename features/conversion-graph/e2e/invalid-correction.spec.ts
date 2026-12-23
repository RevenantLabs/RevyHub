/** Adverse journey: invalid input, then a correction, without leftover results. */
export const spec = {
  route: "/tools/conversion-graph",
  viewport: ["mobile", "desktop"],
  steps: [
    { action: "visit", target: "/tools/conversion-graph" },
    { action: "fill", target: "Snapshot JSON", value: "{bad" },
    { action: "fill", target: "Source asset", value: "native" },
    { action: "fill", target: "Destination asset", value: "native" },
    { action: "click", target: "Build route graph" },
    { action: "expect", target: "alert", value: "Snapshot is not valid JSON" },
    { action: "fill", target: "Snapshot JSON", value: "annotated sample JSON from the fixture" },
    { action: "fill", target: "Destination asset", value: "EURC:GISSUER" },
    { action: "click", target: "Build route graph" },
    { action: "expect", target: "text", value: "Conversion graph" },
    { action: "click", target: "Reset" },
    { action: "expect", target: "text", value: "No conversion graph yet" }
  ]
} as const;
