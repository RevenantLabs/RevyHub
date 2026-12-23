import { secretSeed } from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";
import { MAX_FIELD_CHARS } from "@/features/return-value-diff/lib/limits";

export const malformedJson = `{
  "status": "success",
  "retval": { "scvI32": "42"
}`;

export const oversizeCapture = "x".repeat(MAX_FIELD_CHARS + 1);

export const captureWithSecret = `{
  "status": "success",
  "retval": { "scvString": "${secretSeed}" }
}`;

export const nestedTooDeep = (() => {
  let value: unknown = { scvU32: "1" };
  for (let i = 0; i < 18; i += 1) value = { scvVec: [value] };
  return JSON.stringify({ status: "success", retval: value });
})();

export const outOfRangeI32 = `{
  "status": "success",
  "retval": { "scvI32": "2147483648" }
}`;

export const duplicateMapKeys = `{
  "status": "success",
  "retval": {
    "scvMap": [
      { "key": { "scvSymbol": "a" }, "val": { "scvU32": "1" } },
      { "key": { "scvSymbol": "a" }, "val": { "scvU32": "2" } }
    ]
  }
}`;
