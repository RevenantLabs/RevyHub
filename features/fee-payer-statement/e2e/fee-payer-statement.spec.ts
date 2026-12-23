/**
 * End-to-end specification for the Fee Payer Spend Statement tool.
 *
 * Written as executable steps so the intended behaviour is reviewable before a
 * browser runner is wired into CI. Every step is offline.
 */
export const spec = {
  route: "/tools/fee-payer-statement",
  steps: [
    { action: "visit", target: "/tools/fee-payer-statement" },
    { action: "expect", target: "heading", value: "Fee Payer Spend Statement" },
    { action: "expect", target: "text", value: "No fee statement yet" },
    { action: "expect", target: "text", value: "Annotated sample" },

    { action: "click", target: "submit", note: "nothing pasted" },
    { action: "expect", target: "alert", value: "Add transaction records first" },

    { action: "paste", target: "textarea", value: "[{ \"hash\": \"not-a-hash\" }]" },
    { action: "click", target: "submit" },
    { action: "expect", target: "alert", value: "One or more records are invalid" },
    { action: "expect", target: "text", value: "Row 1, field hash" },

    {
      action: "paste",
      target: "textarea",
      value: "annotated sample JSON from the fixture",
      note: "correction after invalid input"
    },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "Fee payer statement" },
    { action: "expect", target: "text", value: "700 stroops" },
    { action: "expect", target: "text", value: "150 stroops" },
    { action: "expect", target: "network", value: "no requests made" },

    { action: "click", target: "button", value: "Reset" },
    { action: "expect", target: "text", value: "No fee statement yet" },
    { action: "expect", target: "absent", value: "700 stroops" },

    { action: "click", target: "button", value: "Load sample" },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "Charged fees by payer and UTC day" },
    { action: "keydown", target: "Tab", note: "summary and detail tables are reachable" }
  ]
} as const;
