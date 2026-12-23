/**
 * End-to-end specification for Direct Payment Readiness Review.
 *
 * Documented as executable steps so the behaviour is reviewable even before a
 * browser runner is wired into CI. The journey covers correction after invalid
 * input: an empty submit, a bad amount, then a valid replacement.
 */
export const spec = {
  route: "/tools/recipient-readiness",
  steps: [
    { action: "visit", target: "/tools/recipient-readiness" },
    { action: "expect", target: "heading", value: "Direct Payment Readiness Review" },
    { action: "expect", target: "text", value: "No recipient batch reviewed yet" },

    { action: "click", target: "submit", note: "nothing pasted" },
    { action: "expect", target: "alert", value: "Add a readiness document first" },

    { action: "paste", target: "textarea", value: "JSON with an 8-decimal amount on payment row 1" },
    { action: "click", target: "submit" },
    { action: "expect", target: "alert", value: "A payment amount is not valid" },
    { action: "expect", target: "text", value: "See payment row 1" },

    { action: "click", target: "button", value: "Reset" },
    { action: "expect", target: "text", value: "No recipient batch reviewed yet" },
    { action: "expect", target: "absent", value: "the previous amount error" },

    { action: "click", target: "button", value: "Load annotated sample" },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "Summary" },
    { action: "expect", target: "text", value: "Incomplete evidence" },
    { action: "click", target: "tab", value: "Detail" },
    { action: "expect", target: "text", value: "Capacity shortfall" },
    { action: "expect", target: "text", value: "Authorization blocker" },
    { action: "expect", target: "text", value: "Missing snapshot" },
    { action: "expect", target: "network", value: "no requests made" },

    { action: "click", target: "button", value: "Reset" },
    { action: "expect", target: "text", value: "No recipient batch reviewed yet" },
    { action: "expect", target: "absent", value: "Capacity shortfall" }
  ]
} as const;
