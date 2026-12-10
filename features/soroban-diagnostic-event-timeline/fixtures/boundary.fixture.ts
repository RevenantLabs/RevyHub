import { Keypair, xdr } from "@stellar/stellar-sdk";
import { buildDiagnosticEventXdr } from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";

export const syntheticSecretSeed = Keypair.fromRawEd25519Seed(
  Buffer.alloc(32, 77),
).secret();

function makeNestedVec(levels: number): xdr.ScVal {
  let current: xdr.ScVal = xdr.ScVal.scvSymbol("leaf");
  for (let i = 0; i < levels; i += 1) {
    current = xdr.ScVal.scvVec([current]);
  }
  return current;
}

/**
 * Boundary simulation bundle containing:
 * 1. A failed contract call diagnostic event with scvError
 * 2. A deeply nested ScVal triggering bounded depth truncation
 * 3. One malformed XDR entry preserved inline beside valid events
 */
export const boundaryMixedSimulationBundle = JSON.stringify(
  {
    events: [
      buildDiagnosticEventXdr({
        type: "diagnostic",
        inSuccessfulContractCall: false,
        withContractId: false,
        topics: [xdr.ScVal.scvSymbol("fn_return"), xdr.ScVal.scvSymbol("swap")],
        data: xdr.ScVal.scvError(
          xdr.ScError.sceContract(4),
        ),
      }),
      buildDiagnosticEventXdr({
        type: "contract",
        inSuccessfulContractCall: true,
        topics: [xdr.ScVal.scvSymbol("nested")],
        data: makeNestedVec(6),
      }),
      "%%%corrupted-event-xdr%%%",
    ],
  },
  null,
  2,
);
