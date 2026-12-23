const a = "a".repeat(64), b = "b".repeat(64), c = "c".repeat(64), d = "d".repeat(64);
export const sampleHeaders = [
  { network: "testnet", sequence: "102", hash: b, prev_hash: a },
  { network: "testnet", sequence: "100", hash: a, prev_hash: "0".repeat(64) },
  { network: "testnet", sequence: "102", hash: b, prev_hash: a },
  { network: "testnet", sequence: "102", hash: c, prev_hash: a },
  { network: "testnet", sequence: "104", hash: d, prev_hash: b }
];
export const sampleText = JSON.stringify(sampleHeaders, null, 2);
