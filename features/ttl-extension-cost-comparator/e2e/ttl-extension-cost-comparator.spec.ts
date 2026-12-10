export const spec = {
  route: "/tools/ttl-extension-cost-comparator",
  steps: [
    { action: "visit", target: "/tools/ttl-extension-cost-comparator" },
    { action: "expect", target: "heading", value: "TTL Extension Simulation Cost Comparator" },
    { action: "expect", target: "text", value: "No TTL simulations compared yet" },
    { action: "click", target: "Load normal extension pair" },
    { action: "click", target: "Compare TTL simulations" },
    { action: "expect", target: "text", value: "Resource cost and fee deltas" },
    { action: "click", target: "Load failed / large fee / added keys example" },
    { action: "click", target: "Compare TTL simulations" },
    { action: "expect", target: "text", value: "Missing metrics and simulation warnings" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
