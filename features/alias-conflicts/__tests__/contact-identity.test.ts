import { describe, expect, it } from "vitest";
import { StrKey } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";
import { parseContactExport, MAX_CONTACTS, MAX_EXPORT_CHARS } from "@/features/alias-conflicts/lib/contact-identity";
import { firstAddress } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";

const exportOf = (contacts: unknown[], network = "testnet") => JSON.stringify({ network, contacts });
describe("contact identity", () => {
  it("retains alias, network, base address and exact muxed ID", () => {
    const bytes = Buffer.alloc(40);
    bytes.set(StrKey.decodeEd25519PublicKey(firstAddress));
    bytes.writeBigUInt64BE(18446744073709551615n, 32);
    const muxed = StrKey.encodeMed25519PublicKey(bytes);
    const result = parseContactExport(exportOf([{ alias: "Équipe", address: muxed, assetIssuer: firstAddress }]), 1);
    expect(result.ok && result.value.contacts[0]).toMatchObject({ alias: "Équipe", normalizedAlias: "équipe", address: muxed, baseAddress: firstAddress, muxedId: "18446744073709551615", assetIssuer: firstAddress, network: "testnet" });
  });
  it("provides source and row references for invalid data", () => {
    expect(parseContactExport(exportOf([{ alias: "x", address: "bad" }]), 2)).toEqual({ ok: false, code: "invalid_address", detail: { source: 2, field: "export 2.contacts[1].address" } });
    expect(parseContactExport(exportOf([{ alias: "x", address: firstAddress, muxedId: "18446744073709551616" }]), 1)).toMatchObject({ ok: false, code: "invalid_muxed_id" });
    expect(parseContactExport(exportOf([{ alias: "x", address: firstAddress, assetIssuer: "Sinvalid" }]), 1)).toMatchObject({ ok: false, code: "secret_key", detail: { field: "export 1.contacts[1].assetIssuer" } });
  });
  it("keeps an alias exactly as imported while comparing its trimmed form", () => {
    const result = parseContactExport(exportOf([{ alias: "  Desk  ", address: firstAddress }]), 1);
    expect(result.ok && result.value.contacts[0]).toMatchObject({ alias: "  Desk  ", normalizedAlias: "desk" });
  });
  it("enforces bounds before parsing and rejects private keys", () => {
    expect(parseContactExport("x".repeat(MAX_EXPORT_CHARS + 1), 1)).toMatchObject({ ok: false, code: "too_large" });
    expect(parseContactExport(exportOf(Array(MAX_CONTACTS + 1).fill({ alias: "x", address: firstAddress })), 1)).toMatchObject({ ok: false, code: "too_large" });
    expect(parseContactExport(exportOf([{ alias: "x", address: `S${"A".repeat(55)}` }]), 1)).toMatchObject({ ok: false, code: "secret_key" });
  });
});
