import { StrKey, xdr } from "@stellar/stellar-sdk";

export interface FormattedScVal {
  text: string;
  truncated: boolean;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function int128FromParts(hi: xdr.Int64, lo: xdr.Uint64): bigint {
  return (BigInt(hi.toString()) << BigInt(64)) + BigInt(lo.toString());
}

function uint128FromParts(hi: xdr.Uint64, lo: xdr.Uint64): bigint {
  return (BigInt(hi.toString()) << BigInt(64)) + BigInt(lo.toString());
}

function formatScAddress(addr: xdr.ScAddress): string {
  const sw = addr.switch().name;
  if (sw === "scAddressTypeAccount") {
    return StrKey.encodeEd25519PublicKey(addr.accountId().ed25519());
  }
  if (sw === "scAddressTypeContract") {
    return StrKey.encodeContract(Buffer.from(addr.contractId()));
  }
  return `address(${sw})`;
}

/**
 * Format a Soroban ScVal losslessly with strict recursion-depth bounds and
 * safe handling for unknown/unsupported ScVal variants.
 */
export function formatScValBounded(
  val: xdr.ScVal,
  maxDepth: number,
  depth = 0,
): FormattedScVal {
  if (depth >= maxDepth) {
    return { text: "[depth limit reached]", truncated: true };
  }

  const sw = val.switch().name;
  try {
    if (sw === "scvVoid") return { text: "void", truncated: false };
    if (sw === "scvBool") return { text: String(val.b()), truncated: false };
    if (sw === "scvU32") return { text: String(val.u32()), truncated: false };
    if (sw === "scvI32") return { text: String(val.i32()), truncated: false };
    if (sw === "scvU64") return { text: val.u64().toString(), truncated: false };
    if (sw === "scvI64") return { text: val.i64().toString(), truncated: false };
    if (sw === "scvTimepoint") {
      return { text: `timepoint(${val.timepoint().toString()})`, truncated: false };
    }
    if (sw === "scvDuration") {
      return { text: `duration(${val.duration().toString()})`, truncated: false };
    }
    if (sw === "scvU128") {
      const p = val.u128();
      return { text: uint128FromParts(p.hi(), p.lo()).toString(), truncated: false };
    }
    if (sw === "scvI128") {
      const p = val.i128();
      return { text: int128FromParts(p.hi(), p.lo()).toString(), truncated: false };
    }
    if (sw === "scvSymbol") {
      return { text: val.sym().toString("utf8"), truncated: false };
    }
    if (sw === "scvString") {
      return { text: JSON.stringify(val.str().toString("utf8")), truncated: false };
    }
    if (sw === "scvBytes") {
      return {
        text: `0x${bytesToHex(Uint8Array.from(val.bytes()))}`,
        truncated: false,
      };
    }
    if (sw === "scvAddress") {
      return { text: formatScAddress(val.address()), truncated: false };
    }
    if (sw === "scvError") {
      const errVal = val.error();
      return {
        text: `error(${errVal.switch().name})`,
        truncated: false,
      };
    }
    if (sw === "scvVec") {
      const items = val.vec() ?? [];
      let truncated = false;
      const parts = items.map((item) => {
        const res = formatScValBounded(item, maxDepth, depth + 1);
        if (res.truncated) truncated = true;
        return res.text;
      });
      return { text: `[${parts.join(", ")}]`, truncated };
    }
    if (sw === "scvMap") {
      const entries = val.map() ?? [];
      let truncated = false;
      const parts = entries.map((entry) => {
        const k = formatScValBounded(entry.key(), maxDepth, depth + 1);
        const v = formatScValBounded(entry.val(), maxDepth, depth + 1);
        if (k.truncated || v.truncated) truncated = true;
        return `${k.text}: ${v.text}`;
      });
      return { text: `{${parts.join(", ")}}`, truncated };
    }
    if (sw === "scvLedgerKeyContractInstance") {
      return { text: "ledgerKey(contractInstance)", truncated: false };
    }
    return { text: `[unsupported ScVal variant: ${sw}]`, truncated: false };
  } catch {
    return { text: `[unreadable ScVal: ${sw}]`, truncated: false };
  }
}

export function formatContractIdShort(contractId: string | null): string {
  if (!contractId) return "System / anonymous";
  if (contractId.length <= 16) return contractId;
  return `${contractId.slice(0, 6)}...${contractId.slice(-6)}`;
}
