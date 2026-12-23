/**
 * End-to-end specification for the Payment Settlement Delay Distribution tool.
 *
 * Written as executable steps so the intended behaviour is reviewable before a
 * browser runner is wired into CI. Every step is offline: the tool must not
 * issue a single request, so a passing run is also a network assertion.
 */
export const spec = {
  route: "/tools/settlement-delay",
  steps: [
    { action: "visit", target: "/tools/settlement-delay" },
    { action: "expect", target: "heading", value: "Payment Settlement Delay Distribution" },
    { action: "expect", target: "text", value: "No settlement records checked yet" },

    { action: "click", target: "button", value: "Load annotated sample" },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "Summary" },
    { action: "expect", target: "text", value: "Incomplete evidence" },
    { action: "expect", target: "text", value: "3000 ms" },
    { action: "expect", target: "text", value: "Detail" },
    { action: "expect", target: "network", value: "no requests made" },

    { action: "click", target: "button", value: "Reset" },
    { action: "expect", target: "text", value: "No settlement records checked yet" },
    { action: "expect", target: "absent", value: "3000 ms" },

    { action: "paste", target: "textarea", value: "JSON whose first submission hash is not 64 hex characters" },
    { action: "click", target: "submit" },
    { action: "expect", target: "alert", value: "Some records need a fix" },
    { action: "expect", target: "text", value: "submissions row 1, field hash" },

    {
      action: "paste",
      target: "textarea",
      value: "corrected single-sample JSON",
      note: "correction after invalid input"
    },
    { action: "click", target: "submit" },
    { action: "expect", target: "text", value: "Every confirmed payment has a usable delay" },
    { action: "expect", target: "text", value: "500 ms" },

    { action: "click", target: "button", value: "Reset" },
    { action: "click", target: "submit", note: "nothing pasted" },
    { action: "expect", target: "alert", value: "Add records first" },

    { action: "keydown", target: "Summary link", value: "Enter" },
    { action: "expect", target: "focus", value: "summary section remains reachable by keyboard" }
  ]
} as const;
