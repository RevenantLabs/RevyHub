export const spec = {
  route: "/tools/soroban-storage-key-collision-auditor",
  steps: [
    { action: "visit", target: "/tools/soroban-storage-key-collision-auditor" },
    { action: "expect", target: "heading", value: "Soroban Storage Key Collision Auditor" },
    { action: "expect", target: "text", value: "No storage keys audited yet" },
    { action: "click", target: "Load duplicate + namespace separation example" },
    { action: "click", target: "Audit storage key collisions" },
    { action: "expect", target: "text", value: "Storage key collision audit summary" },
    { action: "click", target: "Load symbol-vs-string + invalid row example" },
    { action: "click", target: "Audit storage key collisions" },
    { action: "expect", target: "text", value: "Invalid rows preserved with diagnostics" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
