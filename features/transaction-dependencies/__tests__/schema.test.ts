import { describe, expect, it } from "vitest";
import { MAX_INPUT_LENGTH } from "@/features/transaction-dependencies/lib/limits";
import { parseDraftInput, parseDraftJson } from "@/features/transaction-dependencies/schema";
import {
  sampleJson,
  secretDocumentJson,
  secretSeed,
  signedDocumentJson
} from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

describe("parseDraftInput", () => {
  it("accepts the sample document", () => {
    expect(parseDraftInput(sampleJson).ok).toBe(true);
  });

  it("rejects empty input and oversized input before parsing", () => {
    expect(parseDraftInput("   ")).toEqual({ ok: false, code: "empty_input" });
    expect(parseDraftInput("x".repeat(MAX_INPUT_LENGTH + 1))).toEqual({
      ok: false,
      code: "input_too_large"
    });
  });

  it("rejects a secret seed without returning it", () => {
    const result = parseDraftInput(secretSeed);
    expect(result).toEqual({ ok: false, code: "secret_key" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });

  it("rejects a document that embeds a secret account field", () => {
    expect(parseDraftInput(secretDocumentJson)).toEqual({ ok: false, code: "secret_key" });
  });
});

describe("parseDraftJson", () => {
  it("rejects signed material", () => {
    expect(parseDraftJson(signedDocumentJson)).toEqual({ ok: false, code: "signed_material" });
  });

  it("rejects malformed JSON and non-object roots", () => {
    expect(parseDraftJson("{")).toEqual({ ok: false, code: "invalid_json" });
    expect(parseDraftJson("[]")).toEqual({ ok: false, code: "invalid_input" });
  });
});
