/** Browser journey: offline sample, error correction, source navigation, and reset. */
export const spec = {
  route: "/tools/alias-conflicts",
  steps: [
    { action: "visit", target: "/tools/alias-conflicts" },
    { action: "fill", target: "First address book JSON", value: "bad JSON" },
    { action: "click", target: "Compare address books" },
    { action: "expect", target: "alert", value: "export 1" },
    { action: "click", target: "Load annotated sample" },
    { action: "click", target: "Compare address books" },
    { action: "expect", target: "Alias conflicts", value: "1" },
    { action: "click", target: "Inspect source" },
    { action: "click", target: "Reset" },
    { action: "expect", target: "empty state" }
  ]
} as const;
