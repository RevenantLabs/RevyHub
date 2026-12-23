import { describe, expect, it } from "vitest";
import { parseJsonDocument } from "@/features/response-shapes/lib/json-document";
import { sampleResponseShapes } from "@/features/response-shapes/lib/shape-sampling";
import { parseResponseShapesInput } from "@/features/response-shapes/schema";
import {
  ACCOUNTS_ENDPOINT,
  PAYMENTS_ENDPOINT,
  annotatedSampleText
} from "@/features/response-shapes/fixtures/responseShapes.fixture";
import {
  emptyArrayBundle,
  exactIntegerNumber,
  mixedElementTypes,
  nullVersusMissing
} from "@/features/response-shapes/fixtures/boundary.fixture";
import { formatExactNumber } from "@/features/response-shapes/lib/format";

function sample(text: string) {
  const parsed = parseResponseShapesInput({ bundle: text });
  if (!parsed.ok) throw new Error(`fixture failed: ${parsed.code}`);
  return sampleResponseShapes(parsed.value);
}

describe("sampleResponseShapes", () => {
  it("infers paths, types and presence counts without array indices", () => {
    const report = sample(annotatedSampleText);
    const accounts = report.baseline.find((shape) => shape.endpoint === ACCOUNTS_ENDPOINT);
    expect(accounts).toBeDefined();
    expect(accounts?.sampleCount).toBe(2);

    const paths = accounts?.fields.map((field) => field.path) ?? [];
    expect(paths.some((path) => /\[\d+]/.test(path))).toBe(false);
    expect(paths).toContain("balances[].asset_type");
    expect(paths).toContain("balances[].balance");
    expect(paths).toContain("signers[].weight");

    const sequence = accounts?.fields.find((field) => field.path === "sequence");
    expect(sequence).toMatchObject({ types: ["string"], presentCount: 2 });

    const balances = accounts?.fields.find((field) => field.path === "balances");
    expect(balances).toMatchObject({ types: ["array"], presentCount: 2 });
  });

  it("records an empty array path and does not invent element fields from it", () => {
    const report = sample(emptyArrayBundle);
    const baseline = report.baseline[0];
    expect(baseline.fields.map((field) => field.path)).toEqual(["records"]);
    expect(baseline.emptyArrayPaths).toContain("records");
    expect(baseline.fields.some((field) => field.path.startsWith("records[]"))).toBe(false);

    const candidate = report.candidate[0];
    expect(candidate.fields.map((field) => field.path)).toContain("records[].id");
  });

  it("records mixed element types on the merged array path", () => {
    const report = sample(mixedElementTypes);
    const records = report.baseline[0].fields.find((field) => field.path === "_embedded" ? false : field.path === "records[]");
    expect(report.baseline[0].mixedTypePaths).toContain("records[]");
    expect(records?.types).toEqual(["object", "string"]);
  });

  it("treats null and missing as different observations", () => {
    const report = sample(nullVersusMissing);
    const baselinePaths = report.baseline[0].fields.map((field) => field.path);
    const candidateMemo = report.candidate[0].fields.find((field) => field.path === "memo");
    expect(baselinePaths).not.toContain("memo");
    expect(candidateMemo).toMatchObject({ types: ["null"], presentCount: 1, nullCount: 1 });
  });

  it("keeps a JSON integer token exact", () => {
    const parsed = parseJsonDocument(exactIntegerNumber);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok || parsed.value.type !== "object") return;
    const baseline = parsed.value.entries.find((entry) => entry.key === "baseline");
    expect(baseline?.value.type).toBe("array");
    if (baseline?.value.type !== "array") return;
    const body = baseline.value.items[0];
    expect(body.type).toBe("object");
    if (body.type !== "object") return;
    const bodyNode = body.entries.find((entry) => entry.key === "body");
    expect(bodyNode?.value.type).toBe("object");
    if (bodyNode?.value.type !== "object") return;
    const ledger = bodyNode.value.entries.find((entry) => entry.key === "ledger");
    expect(ledger?.value).toEqual({ type: "number", raw: "9007199254740993" });
    expect(formatExactNumber("9007199254740993")).toBe("9007199254740993");
    expect(BigInt("9007199254740993") > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
  });

  it("lists mixed payment records from the annotated sample", () => {
    const report = sample(annotatedSampleText);
    const payments = report.baseline.find((shape) => shape.endpoint === PAYMENTS_ENDPOINT);
    expect(payments?.mixedTypePaths).toContain("_embedded.records[]");
  });
});
