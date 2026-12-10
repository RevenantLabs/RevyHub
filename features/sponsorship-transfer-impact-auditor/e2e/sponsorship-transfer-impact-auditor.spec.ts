export const spec = {
  route: "/tools/sponsorship-transfer-impact-auditor",
  steps: [
    { action: "visit", target: "/tools/sponsorship-transfer-impact-auditor" },
    { action: "expect", target: "heading", value: "Sponsorship Transfer Impact Auditor" },
    { action: "expect", target: "text", value: "No sponsorship snapshots compared yet" },
    { action: "click", target: "Load normal example" },
    { action: "click", target: "Audit sponsorship impact" },
    { action: "expect", target: "text", value: "Account reserve burden deltas" },
    { action: "expect", target: "text", value: "Sponsorship entry changes" },
    { action: "click", target: "Load boundary gap example" },
    { action: "click", target: "Audit sponsorship impact" },
    { action: "expect", target: "text", value: "Incomplete evidence and counter gaps" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
