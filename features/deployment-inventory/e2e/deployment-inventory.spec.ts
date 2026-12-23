/**
 * End-to-end specification for the Contract Deployment Inventory.
 *
 * Documented as executable steps so the journey is reviewable even before a
 * browser runner is wired into CI. The sample is `fixtures/records.fixture.ts`.
 */
export const spec = {
  route: "/tools/deployment-inventory",
  steps: [
    { action: "visit", target: "/tools/deployment-inventory" },
    { action: "expect", target: "heading", value: "Contract Deployment Inventory" },
    { action: "expect", target: "text", value: "No inventory built yet" },

    { action: "click", target: "Build inventory" },
    { action: "expect", target: "alert", value: "Paste an inventory document first" },

    { action: "paste", target: "Deployment inventory JSON", value: "{" },
    { action: "click", target: "Build inventory" },
    { action: "expect", target: "alert", value: "That text is not a JSON object" },

    // Correction after invalid input.
    { action: "fill", target: "Deployment inventory JSON", value: "<sampleJson>" },
    { action: "click", target: "Build inventory" },
    { action: "expect", target: "status", value: "Evidence is incomplete" },
    { action: "expect", target: "text", value: "Shared code" },
    { action: "expect", target: "text", value: "Missing installation" },
    { action: "expect", target: "text", value: "XLM (native)" },
    { action: "expect", target: "text", value: "Code changed since deployment" },

    { action: "click", target: "Reset" },
    { action: "expect", target: "text", value: "No inventory built yet" },
    { action: "expectNotVisible", target: "text", value: "Summary" },

    { action: "paste", target: "Deployment inventory JSON", value: '{ "network": "testnet", "deployments": [], "installations": [] }' },
    { action: "click", target: "Build inventory" },
    { action: "expect", target: "status", value: "Empty result" },

    { action: "click", target: "Load sample" },
    { action: "click", target: "Build inventory" },
    { action: "expect", target: "text", value: "4" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
