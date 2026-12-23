import { err, ok, type Result } from "@/core/result/result";
import { MAX_INPUT_BYTES, MAX_ROWS, type ContinuityErrorCode, type Header, type ValidationIssue } from "@/features/ledger-continuity/types";

const hex = /^[0-9a-fA-F]{64}$/;
const integer = /^[1-9][0-9]*$/;
const seed = /S[A-Z2-7]{55}/;
export const containsSeedLike = (raw: string): boolean => seed.test(raw.toUpperCase());
const own = (value: Record<string, unknown>, key: string) => Object.prototype.hasOwnProperty.call(value, key);
const object = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const fail = (code: ContinuityErrorCode, row?: number, field?: string) => err<ContinuityErrorCode, ValidationIssue>(code, { row, field });

/** Horizon records may be supplied as an array or inside an exported _embedded.records wrapper. */
export function parseLedgerContinuityInput(raw: string): Result<Header[], ContinuityErrorCode, ValidationIssue> {
  if (raw.length > MAX_INPUT_BYTES || new TextEncoder().encode(raw).length > MAX_INPUT_BYTES) return fail("too_large");
  // Check the bounded source before JSON parsing; rejected material is never copied to state or UI.
  if (containsSeedLike(raw)) return fail("seed_rejected");
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return fail("invalid_json"); }
  const pending: unknown[] = [parsed];
  while (pending.length) {
    const value = pending.pop();
    if (typeof value === "string" && seed.test(value.toUpperCase())) return fail("seed_rejected");
    if (Array.isArray(value)) for (const entry of value) pending.push(entry);
    else if (object(value)) for (const entry of Object.values(value)) pending.push(entry);
  }
  let rows: unknown;
  let defaultNetwork: unknown;
  if (Array.isArray(parsed)) rows = parsed;
  else if (object(parsed)) {
    defaultNetwork = parsed.network;
    rows = Array.isArray(parsed.records) ? parsed.records : object(parsed._embedded) ? parsed._embedded.records : undefined;
  }
  if (!Array.isArray(rows)) return fail("invalid_shape");
  if (rows.length > MAX_ROWS) return fail("too_many_rows");
  const headers: Header[] = [];
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    const number = index + 1;
    if (!object(row)) return fail("invalid_shape", number);
    const network = own(row, "network") ? row.network : defaultNetwork;
    if (typeof network !== "string" || !network.trim() || network !== network.trim() || network.length > 128) return fail("invalid_network", number, "network");
    const seq = row.sequence;
    if (seq === undefined || seq === null || seq === "") return fail("missing_field", number, "sequence");
    if ((typeof seq !== "string" && typeof seq !== "number") || !integer.test(String(seq)) || (typeof seq === "number" && !Number.isSafeInteger(seq))) return fail("invalid_sequence", number, "sequence");
    const hash = row.hash;
    const prev = row.prev_hash ?? row.previous_hash;
    if (hash === undefined) return fail("missing_field", number, "hash");
    if (prev === undefined) return fail("missing_field", number, "prev_hash");
    if (typeof hash !== "string" || !hex.test(hash)) return fail("invalid_hash", number, "hash");
    if (typeof prev !== "string" || !hex.test(prev)) return fail("invalid_hash", number, "prev_hash");
    headers.push({ network, sequence: String(seq), hash: hash.toLowerCase(), prevHash: prev.toLowerCase(), row: number });
  }
  return ok(headers);
}
