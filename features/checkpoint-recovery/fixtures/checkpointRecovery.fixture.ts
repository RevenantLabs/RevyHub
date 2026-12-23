/** Synthetic example: alpha resumes at 101; beta at 106; gamma has no work. */
export const sampleInput = JSON.stringify({
  network: "testnet", target: "110", oldestRetained: "95", latestRetained: "110", maxBatch: "5", maxBatches: "3",
  streams: [
    { id: "alpha", checkpoint: "100", semantics: "inclusive" },
    { id: "beta", checkpoint: "106", semantics: "exclusive" },
    { id: "gamma", checkpoint: "110", semantics: "inclusive" }
  ]
}, null, 2);
