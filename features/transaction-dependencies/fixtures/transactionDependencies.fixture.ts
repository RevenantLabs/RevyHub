import { Keypair } from "@stellar/stellar-sdk";
import { DOCUMENT_FORMAT } from "@/features/transaction-dependencies/types";

/**
 * Deterministic accounts derived from fixed seeds.
 *
 * Hand-typed Stellar addresses have the wrong checksum, so every fixture
 * address is produced from a raw seed rather than written out.
 */
const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const sourceAccount = seed(1).publicKey();
export const payeeAccount = seed(2).publicKey();
export const issuerAccount = seed(3).publicKey();
export const accountX = seed(4).publicKey();
export const accountY = seed(5).publicKey();

/** Used only to assert rejection. Never rendered. */
export const secretSeed = seed(6).secret();

export const usdc = { code: "USDC", issuer: issuerAccount };

export const sampleDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "create-payee",
      sourceAccount,
      operations: [
        {
          type: "createAccount",
          destination: payeeAccount,
          startingBalance: "2.0000000"
        }
      ]
    },
    {
      id: "open-trustline",
      sourceAccount: payeeAccount,
      operations: [
        {
          type: "changeTrust",
          asset: usdc,
          limit: "1000.0000000"
        }
      ]
    },
    {
      id: "pay-payee",
      sourceAccount,
      operations: [
        {
          type: "payment",
          destination: payeeAccount,
          asset: usdc,
          amount: "10.0000000"
        }
      ]
    }
  ],
  evidence: {
    accounts: [sourceAccount, issuerAccount],
    trustlines: [{ account: sourceAccount, asset: usdc }]
  }
};

export const sampleJson = JSON.stringify(sampleDocument, null, 2);

export const expectedSampleOrder = ["create-payee", "open-trustline", "pay-payee"] as const;

export const createThenPayDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "create-payee",
      sourceAccount,
      operations: [
        {
          type: "createAccount",
          destination: payeeAccount,
          startingBalance: "2.0000000"
        }
      ]
    },
    {
      id: "pay-payee",
      sourceAccount,
      operations: [
        {
          type: "payment",
          destination: payeeAccount,
          asset: { code: "XLM" },
          amount: "1.5000000"
        }
      ]
    }
  ],
  evidence: {
    accounts: [sourceAccount],
    trustlines: []
  }
};

export const createThenPayJson = JSON.stringify(createThenPayDocument, null, 2);

export const missingTrustlineDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "pay-payee",
      sourceAccount,
      operations: [
        {
          type: "payment",
          destination: payeeAccount,
          asset: usdc,
          amount: "10.0000000"
        }
      ]
    }
  ],
  evidence: {
    accounts: [sourceAccount, payeeAccount, issuerAccount],
    trustlines: [{ account: sourceAccount, asset: usdc }]
  }
};

export const missingTrustlineJson = JSON.stringify(missingTrustlineDocument, null, 2);

export const cycleDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "draft-a",
      sourceAccount,
      operations: [
        {
          type: "createAccount",
          destination: accountX,
          startingBalance: "2.0000000"
        },
        {
          type: "payment",
          destination: accountY,
          asset: { code: "XLM" },
          amount: "1.0000000"
        }
      ]
    },
    {
      id: "draft-b",
      sourceAccount,
      operations: [
        {
          type: "createAccount",
          destination: accountY,
          startingBalance: "2.0000000"
        },
        {
          type: "payment",
          destination: accountX,
          asset: { code: "XLM" },
          amount: "1.0000000"
        }
      ]
    }
  ],
  evidence: {
    accounts: [sourceAccount],
    trustlines: []
  }
};

export const cycleJson = JSON.stringify(cycleDocument, null, 2);

export const internalOrderDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "create-and-pay",
      sourceAccount,
      operations: [
        {
          type: "createAccount",
          destination: payeeAccount,
          startingBalance: "2.0000000"
        },
        {
          type: "payment",
          destination: payeeAccount,
          asset: { code: "XLM" },
          amount: "1.0000000"
        }
      ]
    }
  ],
  evidence: {
    accounts: [sourceAccount],
    trustlines: []
  }
};

export const internalOrderJson = JSON.stringify(internalOrderDocument, null, 2);

export const emptyDraftsDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [],
  evidence: { accounts: [], trustlines: [] }
};

export const emptyDraftsJson = JSON.stringify(emptyDraftsDocument, null, 2);

export const incompleteEvidenceDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "pay-payee",
      sourceAccount,
      operations: [
        {
          type: "payment",
          destination: payeeAccount,
          asset: { code: "XLM" },
          amount: "1.0000000"
        }
      ]
    }
  ]
};

export const incompleteEvidenceJson = JSON.stringify(incompleteEvidenceDocument, null, 2);

export const invalidAddressDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "bad-payee",
      sourceAccount,
      operations: [
        {
          type: "createAccount",
          destination: "GNOTAREALADDRESS",
          startingBalance: "2.0000000"
        }
      ]
    }
  ]
};

export const invalidAddressJson = JSON.stringify(invalidAddressDocument, null, 2);

export const secretDocumentJson = JSON.stringify(
  {
    format: DOCUMENT_FORMAT,
    network: "testnet",
    drafts: [
      {
        id: "secret-draft",
        sourceAccount: secretSeed,
        operations: [
          {
            type: "payment",
            destination: payeeAccount,
            asset: { code: "XLM" },
            amount: "1.0000000"
          }
        ]
      }
    ]
  },
  null,
  2
);

export const signedDocumentJson = JSON.stringify(
  {
    format: DOCUMENT_FORMAT,
    network: "testnet",
    signatures: [{ hint: "abcd", signature: "AAAA" }],
    drafts: []
  },
  null,
  2
);

export const excludedOperationDocument = {
  format: DOCUMENT_FORMAT,
  network: "testnet",
  drafts: [
    {
      id: "mixed",
      sourceAccount,
      operations: [
        { type: "manageData", name: "note", value: "keep-order" },
        {
          type: "payment",
          destination: payeeAccount,
          asset: { code: "XLM" },
          amount: "1.0000000"
        }
      ]
    }
  ],
  evidence: {
    accounts: [sourceAccount, payeeAccount],
    trustlines: []
  }
};

export const excludedOperationJson = JSON.stringify(excludedOperationDocument, null, 2);
