import { StrKey } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import type { ChainInput, ChainOperation, ChainErrorCode, InputProblem } from "@/features/sponsorship-chain/types";

export const MAX_INPUT_CHARS = 65_536;
export const MAX_OPERATIONS = 100;
const SEED = /(?:^|[^A-Z2-7])S[A-Z2-7]{55}(?![A-Z2-7])/;
const SENSITIVE_FIELD = /"[^"\\]*(?:secret|seed|private)[^"\\]*"\s*:/i;
const ADDRESS_FIELD = /^(?:source|sourceAccount|source_account|transactionSource|destination|issuer|sponsoredId|sponsored_id|account|accountId|account_id)$/;
const BEGIN = new Set(["beginSponsoringFutureReserves", "begin_sponsoring_future_reserves"]);
const END = new Set(["endSponsoringFutureReserves", "end_sponsoring_future_reserves"]);
const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
const account = (value: unknown): value is string => typeof value === "string" && (StrKey.isValidEd25519PublicKey(value) || StrKey.isValidMed25519PublicKey(value));
const problem = (code: ChainErrorCode, field: string, row?: number) => err(code, { code, field, row });
function unsafeField(value: unknown, path = "input"): { code: "secret_key" | "invalid_number" | "invalid_shape"; field: string } | null {
  const stack = [{ value, path, depth: 0 }];
  while (stack.length) {
    const current = stack.pop()!;
    if (current.depth > 64) return { code: "invalid_shape", field: current.path };
    if (typeof current.value === "number") return { code: "invalid_number", field: current.path };
    if (Array.isArray(current.value)) {
      for (const item of current.value) stack.push({ value: item, path: current.path, depth: current.depth + 1 });
    } else if (object(current.value)) {
      for (const [key, item] of Object.entries(current.value)) {
        if (/secret|seed|private/i.test(key)) return { code: "secret_key", field: current.path };
        if (ADDRESS_FIELD.test(key) && typeof item === "string" && item.startsWith("S")) {
          return { code: "secret_key", field: key };
        }
        stack.push({ value: item, path: key, depth: current.depth + 1 });
      }
    }
  }
  return null;
}

/** Bound input and reject seed patterns before parsing or retaining an input object. */
export function parseChainInput(raw: string): Result<ChainInput, ChainErrorCode, InputProblem> {
  if (!raw.trim()) return problem("empty_input", "input");
  if (raw.length > MAX_INPUT_CHARS) return problem("input_too_large", "input");
  if (raw.trimStart().startsWith("S") || SEED.test(raw) || SENSITIVE_FIELD.test(raw)) return problem("secret_key", "input");
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return problem("invalid_json", "input"); }
  if (!object(data)) return problem("invalid_shape", "input");
  for (const [key, value] of Object.entries(data)) {
    if (key === "operations") continue;
    if (/secret|seed|private/i.test(key)) return problem("secret_key", "input");
    if (ADDRESS_FIELD.test(key) && typeof value === "string" && value.startsWith("S")) return problem("secret_key", key);
    const unsafe = unsafeField(value, key);
    if (unsafe) return problem(unsafe.code, unsafe.field);
  }
  const transactionSource = data.transactionSource ?? data.sourceAccount ?? data.source_account;
  if (!account(transactionSource)) return problem("invalid_account", "transactionSource");
  const network = data.network ?? data.networkPassphrase ?? data.network_passphrase;
  if (network !== undefined && network !== null && typeof network !== "string") return problem("invalid_shape", "network");
  if (!Array.isArray(data.operations)) return problem("invalid_shape", "operations");
  if (data.operations.length > MAX_OPERATIONS) return problem("too_many_operations", "operations");
  const operations: ChainOperation[] = [];
  for (let index = 0; index < data.operations.length; index++) {
    const row = index + 1;
    const value: unknown = data.operations[index];
    if (!object(value)) return problem("invalid_operation", "type", row);
    const unsafe = unsafeField(value);
    if (unsafe) return problem(unsafe.code, unsafe.field, row);
    if (typeof value.type !== "string" || !value.type.trim()) return problem("invalid_operation", "type", row);
    const sourceValue = value.source ?? value.sourceAccount ?? value.source_account;
    if (sourceValue !== undefined && sourceValue !== null && !account(sourceValue)) return problem("invalid_account", "source", row);
    const source = typeof sourceValue === "string" ? sourceValue : null;
    const type = value.type.trim();
    const sponsoredId = value.sponsoredId ?? value.sponsored_id;
    if (BEGIN.has(type)) {
      if (!account(sponsoredId)) return problem("invalid_account", "sponsoredId", row);
    } else if (sponsoredId !== undefined && sponsoredId !== null && !account(sponsoredId)) {
      return problem("invalid_account", "sponsoredId", row);
    }
    operations.push({ index, type, source, effectiveSource: source ?? transactionSource, inherited: source === null, sponsoredId: typeof sponsoredId === "string" ? sponsoredId : null, raw: value });
  }
  return ok({ transactionSource, operations, network: typeof network === "string" ? network : null });
}

export const isBegin = (type: string) => BEGIN.has(type);
export const isEnd = (type: string) => END.has(type);
