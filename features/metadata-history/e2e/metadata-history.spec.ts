/**
 * End-to-end specification for Asset Metadata Revision History.
 *
 * Covers loading the annotated sample, correcting invalid input, and reset.
 */
export const spec = {
  route: "/tools/metadata-history",
  steps: [
    { action: "visit", target: "/tools/metadata-history" },
    { action: "expect", target: "heading", value: "Asset Metadata Revision History" },
    { action: "click", target: "submit" },
    { action: "expect", target: "alert" },
    { action: "click", target: "Load sample" },
    { action: "expect", target: "text", value: "Revision history" },
    { action: "click", target: "Reset" },
    { action: "expect", target: "text", value: "No exports reviewed yet" },
    { action: "fill", target: "Dated currency exports", value: "{not-json" },
    { action: "click", target: "submit" },
    { action: "expect", target: "alert" },
    { action: "click", target: "Load sample" },
    { action: "expect", target: "text", value: "Field-level changes" }
  ]
} as const;
