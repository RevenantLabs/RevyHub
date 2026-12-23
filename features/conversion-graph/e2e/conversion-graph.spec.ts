/**
 * Browser journey for the Asset Conversion Route Graph.
 * Documented as executable steps; repository check does not require a runner.
 */
export const spec = {
  route: "/tools/conversion-graph",
  steps: [
    { action: "visit", target: "/tools/conversion-graph" },
    { action: "expect", target: "heading", value: "Asset Conversion Route Graph" },
    { action: "click", target: "Build route graph" },
    { action: "expect", target: "alert" },
    { action: "click", target: "Load annotated sample" },
    { action: "click", target: "Build route graph" },
    { action: "expect", target: "text", value: "Candidate routes" },
    { action: "expect", target: "text", value: "Directed venue edges" },
    { action: "keyboard", target: "summary", value: "Tab then Enter expands a route" }
  ]
} as const;
