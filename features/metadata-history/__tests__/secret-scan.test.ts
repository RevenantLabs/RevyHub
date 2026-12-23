import { describe, expect, it } from "vitest";
import { containsSecretSeed, issuerStartsWithSecretPrefix } from "@/features/metadata-history/lib/secret-scan";
import { parseMetadataHistoryInput } from "@/features/metadata-history/schema";
import { annotatedSampleJson, secretSeed } from "@/features/metadata-history/fixtures/metadataHistory.fixture";

describe("secret scan", () => {
  it("detects a derived seed token", () => {
    expect(containsSecretSeed(`note ${secretSeed}`)).toBe(true);
    expect(issuerStartsWithSecretPrefix(secretSeed)).toBe(true);
  });

  it("rejects a document that contains a seed without echoing it", () => {
    const raw = annotatedSampleJson.replace('"code": "USDC"', `"code": "USDC", "note": "${secretSeed}"`);
    const result = parseMetadataHistoryInput(raw);
    expect(result).toMatchObject({ ok: false, code: "secret_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });
});
