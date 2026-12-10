export const spec = {
  route: "/tools/offer-fill-reconciler",
  steps: [
    { action: "visit", target: "/tools/offer-fill-reconciler" },
    { action: "expect", target: "heading", value: "Offer Fill Evidence Reconciler" },
    { action: "expect", target: "text", value: "No offer evidence reconciled yet" },
    { action: "click", target: "Load edited partial-fill example" },
    { action: "click", target: "Reconcile offer evidence" },
    { action: "expect", target: "text", value: "Offer reconciliation overview" },
    { action: "expect", target: "text", value: "Ordered evidence timeline" },
    { action: "click", target: "Load cancel / duplicate boundary example" },
    { action: "click", target: "Reconcile offer evidence" },
    { action: "expect", target: "text", value: "Cancelled with zero fills" },
    { action: "expectNoRequest", target: "network" }
  ]
} as const;
