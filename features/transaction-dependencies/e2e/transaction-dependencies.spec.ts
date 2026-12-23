/**
 * End-to-end specification for the Transaction Dependency Map.
 *
 * Written as executable steps so the intended behaviour is reviewable before a
 * browser runner is wired into CI. Every step is offline.
 */
export const spec = {
  route: "/tools/transaction-dependencies",
  steps: [
    { action: "visit", target: "/tools/transaction-dependencies" },
    { action: "expect", target: "heading", value: "Transaction Dependency Map" },
    { action: "expect", target: "text", value: "No drafts mapped yet" },

    { action: "click", target: "button", value: "Load sample" },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "create-payee, open-trustline, pay-payee" },
    { action: "expect", target: "network", value: "no requests made" },

    { action: "click", target: "button", value: "Reset" },
    { action: "expect", target: "text", value: "No drafts mapped yet" },
    { action: "expectAbsent", target: "text", value: "Summary" },

    { action: "paste", target: "textarea", value: "{ not json" },
    { action: "click", target: "submit" },
    { action: "expect", target: "alert", value: "The JSON could not be parsed" },

    {
      action: "paste",
      target: "textarea",
      value: "corrected decoded draft document from the fixture",
      note: "correction after invalid input"
    },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "Summary" },

    { action: "click", target: "button", value: "Reset" },
    { action: "paste", target: "textarea", value: "cycle fixture with draft-a and draft-b" },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "Cycle detected" },
    { action: "expect", target: "text", value: "No draft is fully satisfiable with the current evidence." }
  ]
} as const;
