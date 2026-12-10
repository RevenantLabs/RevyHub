export const spec = {
  route: "/tools/soroban-diagnostic-event-timeline",
  steps: [
    { action: "visit", target: "/tools/soroban-diagnostic-event-timeline" },
    { action: "expect", target: "heading", value: "Soroban Diagnostic Event Timeline" },
    { action: "expect", target: "text", value: "No Soroban event bundle decoded yet" },
    { action: "click", target: "Load normal committed + diagnostic example" },
    { action: "click", target: "Decode event timeline" },
    { action: "expect", target: "text", value: "Evidence provenance notice" },
    { action: "expect", target: "text", value: "Ordered events" },
    { action: "click", target: "Load failed call + nested/malformed example" },
    { action: "click", target: "Decode event timeline" },
    { action: "expect", target: "text", value: "Failed call" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
