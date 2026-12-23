import { annotatedSample, samplePoolId } from "@/features/pool-price-bounds/fixtures/annotated-sample.fixture";

export const reversedBoundsDocument = {
  ...annotatedSample,
  deposit: {
    ...annotatedSample.deposit,
    minPrice: { n: 3, d: 4 },
    maxPrice: { n: 1, d: 4 }
  }
};

export const reversedBoundsJson = JSON.stringify(reversedBoundsDocument, null, 2);

export const reversedReservesDocument = {
  ...annotatedSample,
  pool: {
    ...annotatedSample.pool,
    reserves: [
      annotatedSample.pool.reserves[1],
      annotatedSample.pool.reserves[0]
    ]
  }
};

export const reversedReservesJson = JSON.stringify(reversedReservesDocument, null, 2);

export const emptyPoolDocument = {
  ...annotatedSample,
  pool: {
    ...annotatedSample.pool,
    totalShares: "0",
    reserves: [
      { asset: "native", amount: "0" },
      { asset: annotatedSample.pool.reserves[1].asset, amount: "0" }
    ]
  }
};

export const emptyPoolJson = JSON.stringify(emptyPoolDocument, null, 2);

export const emptyReservesDocument = {
  ...annotatedSample,
  pool: {
    ...annotatedSample.pool,
    reserves: []
  }
};

export const emptyReservesJson = JSON.stringify(emptyReservesDocument, null, 2);

export const mismatchedIdDocument = {
  ...annotatedSample,
  deposit: {
    ...annotatedSample.deposit,
    liquidityPoolId: "ab".repeat(32)
  }
};

export const mismatchedIdJson = JSON.stringify(mismatchedIdDocument, null, 2);

export const equalityMinDocument = {
  ...annotatedSample,
  deposit: {
    ...annotatedSample.deposit,
    minPrice: { n: 1, d: 2 },
    maxPrice: { n: 3, d: 4 }
  }
};

export const equalityMaxDocument = {
  ...annotatedSample,
  deposit: {
    ...annotatedSample.deposit,
    minPrice: { n: 1, d: 4 },
    maxPrice: { n: 1, d: 2 }
  }
};

export const largeCrossProductDocument = {
  ...annotatedSample,
  deposit: {
    ...annotatedSample.deposit,
    minPrice: { n: 1, d: 1 },
    maxPrice: { n: 2_147_483_647, d: 1 }
  },
  pool: {
    ...annotatedSample.pool,
    totalShares: "1",
    reserves: [
      { asset: "native", amount: "922337203685.4775807" },
      { asset: annotatedSample.pool.reserves[1].asset, amount: "0.0000001" }
    ]
  }
};

export const secretSeed = `S${"A".repeat(55)}`;

export const secretDocumentJson = JSON.stringify({
  ...annotatedSample,
  note: secretSeed
});

export { samplePoolId };
