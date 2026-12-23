import { firstAddress } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";

/** Same display name and base key, but two different muxed destinations. */
export const adverseFirst = JSON.stringify({ network: "testnet", contacts: [{ alias: "Desk", address: firstAddress, muxedId: "1" }] });
export const adverseSecond = JSON.stringify({ network: "testnet", contacts: [{ alias: "Desk", address: firstAddress, muxedId: "2" }] });
