import { accountA, ACCOUNTS_ENDPOINT, NETWORK } from "@/features/response-shapes/fixtures/responseShapes.fixture";
import { MAX_INPUT_CHARS, MAX_SAMPLES_PER_SIDE } from "@/features/response-shapes/lib/limits";

/** 56-character seed shape. Never a real key; refused on the `S` prefix. */
export const secretSeed = `S${"A".repeat(55)}`;

export const malformedJson = "{ not json";

export const missingCandidate = JSON.stringify({
  network: NETWORK,
  baseline: [
    {
      id: "only-baseline",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { id: accountA }
    }
  ]
});

export const missingBody = JSON.stringify({
  baseline: [{ id: "row-1", endpoint: ACCOUNTS_ENDPOINT }],
  candidate: [{ id: "row-1", endpoint: ACCOUNTS_ENDPOINT, body: { id: accountA } }]
});

export const duplicateId = JSON.stringify({
  baseline: [
    { id: "dup", endpoint: ACCOUNTS_ENDPOINT, body: { id: accountA } },
    { id: "dup", endpoint: ACCOUNTS_ENDPOINT, body: { id: accountA } }
  ],
  candidate: [{ id: "ok", endpoint: ACCOUNTS_ENDPOINT, body: { id: accountA } }]
});

export const emptyArrayBundle = JSON.stringify({
  baseline: [
    {
      id: "empty-records",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { records: [] }
    }
  ],
  candidate: [
    {
      id: "filled-records",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { records: [{ id: "1" }] }
    }
  ]
});

export const nullVersusMissing = JSON.stringify({
  baseline: [
    {
      id: "missing-memo",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { id: accountA }
    }
  ],
  candidate: [
    {
      id: "null-memo",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { id: accountA, memo: null }
    }
  ]
});

export const mixedElementTypes = JSON.stringify({
  baseline: [
    {
      id: "mixed",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { records: [{ id: "1" }, "skip"] }
    }
  ],
  candidate: [
    {
      id: "objects-only",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { records: [{ id: "1" }] }
    }
  ]
});

export const exactIntegerNumber = `{"baseline":[{"id":"n1","endpoint":"${ACCOUNTS_ENDPOINT}","body":{"ledger":9007199254740993}}],"candidate":[{"id":"n2","endpoint":"${ACCOUNTS_ENDPOINT}","body":{"ledger":9007199254740993}}]}`;

export function oversizedBundle(): string {
  return `{"pad":"${"x".repeat(MAX_INPUT_CHARS)}"}`;
}

export function tooManySamples(): string {
  const sample = { id: "s", endpoint: ACCOUNTS_ENDPOINT, body: { id: accountA } };
  const baseline = Array.from({ length: MAX_SAMPLES_PER_SIDE + 1 }, (_, index) => ({
    ...sample,
    id: `b-${index}`
  }));
  return JSON.stringify({
    baseline,
    candidate: [{ ...sample, id: "c-0" }]
  });
}

export function tooDeepBundle(): string {
  let body: unknown = { leaf: true };
  for (let i = 0; i < 30; i += 1) body = { nest: body };
  return JSON.stringify({
    baseline: [{ id: "deep-b", endpoint: ACCOUNTS_ENDPOINT, body }],
    candidate: [{ id: "deep-c", endpoint: ACCOUNTS_ENDPOINT, body: { leaf: true } }]
  });
}
