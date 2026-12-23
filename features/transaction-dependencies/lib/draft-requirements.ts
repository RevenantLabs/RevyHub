import { toStroops } from "@/features/transaction-dependencies/lib/identity";
import type {
  Artifact,
  DecodedDocument,
  DecodedDraft,
  DecodedOperation,
  DraftRequirements,
  ExtractedProduction,
  ExtractedRequirement,
  OperationRequirements
} from "@/features/transaction-dependencies/types";

function accountArtifact(account: string): Artifact {
  return { kind: "account", account };
}

function trustlineArtifact(account: string, assetKey: string): Artifact {
  return { kind: "trustline", account, assetKey };
}

function requirement(
  kind: ExtractedRequirement["kind"],
  account: string,
  operationIndex: number,
  satisfiedInternally: boolean,
  asset: ExtractedRequirement["asset"] = null
): ExtractedRequirement {
  return { kind, account, asset, operationIndex, satisfiedInternally };
}

/**
 * Walks one draft in its original operation order.
 *
 * Later operations may rely on earlier ones in the same draft. Those internal
 * satisfactions are recorded, and the operation list itself is never reordered.
 */
export function extractDraftRequirements(draft: DecodedDraft): DraftRequirements {
  const created = new Set<string>();
  const trustlines = new Set<string>();
  const operations: OperationRequirements[] = [];
  const requires: ExtractedRequirement[] = [];
  const produces: ExtractedProduction[] = [];

  for (const operation of draft.operations) {
    const extracted = extractOperation(operation, created, trustlines);
    operations.push(extracted);
    for (const item of extracted.requires) {
      if (!item.satisfiedInternally) requires.push(item);
    }
    produces.push(...extracted.produces);
    applyProductions(extracted, created, trustlines);
  }

  return {
    id: draft.id,
    index: draft.index,
    sourceAccount: draft.sourceAccount,
    operations,
    exclusions: draft.exclusions,
    requires,
    produces
  };
}

function extractOperation(
  operation: DecodedOperation,
  created: Set<string>,
  trustlines: Set<string>
): OperationRequirements {
  if (operation.type === "createAccount") {
    const requires = [
      requirement(
        "source_exists",
        operation.sourceAccount,
        operation.index,
        created.has(operation.sourceAccount)
      ),
      requirement("account_absent", operation.destination, operation.index, false)
    ];
    const produces = [
      { artifact: accountArtifact(operation.destination), operationIndex: operation.index }
    ];
    return {
      index: operation.index,
      type: operation.type,
      sourceAccount: operation.sourceAccount,
      destination: operation.destination,
      asset: null,
      amount: null,
      limit: null,
      startingBalance: operation.startingBalance,
      requires,
      produces
    };
  }

  if (operation.type === "changeTrust") {
    const removing = toStroops(operation.limit) === 0n;
    const trustKey = `${operation.sourceAccount}:${operation.asset.key}`;
    const requires = [
      requirement(
        "source_exists",
        operation.sourceAccount,
        operation.index,
        created.has(operation.sourceAccount)
      )
    ];
    if (removing) {
      requires.push(
        requirement(
          "trustline_exists",
          operation.sourceAccount,
          operation.index,
          trustlines.has(trustKey),
          operation.asset
        )
      );
    }
    const produces = removing
      ? []
      : [
          {
            artifact: trustlineArtifact(operation.sourceAccount, operation.asset.key),
            operationIndex: operation.index
          }
        ];
    return {
      index: operation.index,
      type: operation.type,
      sourceAccount: operation.sourceAccount,
      destination: null,
      asset: operation.asset,
      amount: null,
      limit: operation.limit,
      startingBalance: null,
      requires,
      produces
    };
  }

  const requires: ExtractedRequirement[] = [
    requirement(
      "source_exists",
      operation.sourceAccount,
      operation.index,
      created.has(operation.sourceAccount)
    ),
    requirement(
      "destination_exists",
      operation.destination,
      operation.index,
      created.has(operation.destination)
    )
  ];

  if (!operation.asset.isNative) {
    const sourceIsIssuer = operation.sourceAccount === operation.asset.issuer;
    const destIsIssuer = operation.destination === operation.asset.issuer;
    if (!sourceIsIssuer) {
      requires.push(
        requirement(
          "source_trustline",
          operation.sourceAccount,
          operation.index,
          trustlines.has(`${operation.sourceAccount}:${operation.asset.key}`),
          operation.asset
        )
      );
    }
    if (!destIsIssuer) {
      requires.push(
        requirement(
          "destination_trustline",
          operation.destination,
          operation.index,
          trustlines.has(`${operation.destination}:${operation.asset.key}`),
          operation.asset
        )
      );
    }
  }

  return {
    index: operation.index,
    type: operation.type,
    sourceAccount: operation.sourceAccount,
    destination: operation.destination,
    asset: operation.asset,
    amount: operation.amount,
    limit: null,
    startingBalance: null,
    requires,
    produces: []
  };
}

function applyProductions(
  operation: OperationRequirements,
  created: Set<string>,
  trustlines: Set<string>
) {
  for (const production of operation.produces) {
    if (production.artifact.kind === "account") created.add(production.artifact.account);
    else trustlines.add(`${production.artifact.account}:${production.artifact.assetKey}`);
  }
  if (
    operation.type === "changeTrust" &&
    operation.limit &&
    toStroops(operation.limit) === 0n &&
    operation.asset
  ) {
    trustlines.delete(`${operation.sourceAccount}:${operation.asset.key}`);
  }
}

/** Extracts requirements for every draft, keeping draft and operation order. */
export function extractDocumentRequirements(document: DecodedDocument): DraftRequirements[] {
  return document.drafts.map(extractDraftRequirements);
}
