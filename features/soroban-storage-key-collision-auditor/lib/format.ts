export function formatContractShort(contractId: string): string {
  if (contractId.length <= 16) return contractId;
  return `${contractId.slice(0, 6)}...${contractId.slice(-6)}`;
}

export function formatXdrDigest(canonicalXdrBase64: string): string {
  if (canonicalXdrBase64.length <= 28) return canonicalXdrBase64;
  return `${canonicalXdrBase64.slice(0, 14)}...${canonicalXdrBase64.slice(-10)}`;
}
