/** Public addresses derived from fixed seed bytes 1, 2 and 3 in the test fixture. */
export const sampleJson = JSON.stringify({
  network: "testnet",
  transactionSource: "GCFIRY65OQE7DFP5KLNS2PF2LVZMUZYJX4OZIEQ36N2IQANUB5XVYOJR",
  operations: [
    { type: "beginSponsoringFutureReserves", sponsoredId: "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U" },
    { type: "createAccount", destination: "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U", startingBalance: "1.0000000" },
    { type: "endSponsoringFutureReserves", source: "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U" }
  ]
}, null, 2);
