"use client";

import { useNetwork } from "@/core/network/NetworkProvider";
import { Button } from "@/core/ui/Button";
import { copy } from "@/features/balance-viewer/copy";
import {
  createBalanceSnapshot,
  downloadBlob,
  getExportFilename
} from "@/features/balance-viewer/lib/export";
import type { AccountBalances } from "@/features/balance-viewer/types";

export function BalanceViewerExport({ data }: { data: AccountBalances }) {
  const { network } = useNetwork();

  function handleExport() {
    const blob = createBalanceSnapshot(network, data.accountId, data.balances);
    downloadBlob(blob, getExportFilename(network, data.accountId));
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-[#68758a]">{copy.exportHint}</p>
      <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
        {copy.exportLabel}
      </Button>
    </div>
  );
}
