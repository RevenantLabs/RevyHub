import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/deployment-inventory/copy";
import { formatExecutable, formatLedger, formatWasmHash } from "@/features/deployment-inventory/lib/format";
import type { DeploymentRecord, InstallationRecord, InventoryReport } from "@/features/deployment-inventory/types";

function currentHashLabel(row: DeploymentRecord): string {
  if (row.executable.variant !== "wasm") return copy.assetNoHash;
  if (!row.currentWasmHash) return copy.currentUnknown;
  return formatWasmHash(row.currentWasmHash);
}

function deploymentHashLabel(row: DeploymentRecord): string {
  return row.executable.variant === "wasm" ? formatWasmHash(row.executable.wasmHash) : copy.assetNoHash;
}

export function DeploymentRecordsView({ report }: { report: InventoryReport }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle id="deployment-records">{copy.recordsTitle}</CardTitle>
      </CardHeader>
      <p className="mb-4 text-sm leading-6 text-[#4e5c73]">{copy.recordsDescription}</p>

      <div className="overflow-x-auto" role="region" aria-labelledby="deployment-records" tabIndex={0}>
        <table className="min-w-full text-left text-xs">
          <caption className="sr-only">{copy.recordsTitle}</caption>
          <thead>
            <tr className="border-b border-[#e3ebf5] text-[#4e5c73]">
              <th scope="col" className="px-2 py-2 font-bold">
                #
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnContract}
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnLedger}
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnExecutable}
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnDeployHash}
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnCurrentHash}
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnSource}
              </th>
            </tr>
          </thead>
          <tbody>
            {report.deployments.map((row) => (
              <tr key={`d-${row.index}`} id={`deployment-${row.index}`} className="border-b border-[#e3ebf5] align-top">
                <td className="px-2 py-2 font-mono">{row.index}</td>
                <td className="break-all px-2 py-2 font-mono">{row.contractId}</td>
                <td className="px-2 py-2 font-mono">{formatLedger(row.ledger)}</td>
                <td className="break-all px-2 py-2 font-mono">{formatExecutable(row.executable)}</td>
                <td className="break-all px-2 py-2 font-mono">{deploymentHashLabel(row)}</td>
                <td className="break-all px-2 py-2 font-mono">{currentHashLabel(row)}</td>
                <td className="break-words px-2 py-2">{row.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-6 text-sm font-bold text-[#172033]">{copy.labelInstallations}</h3>
      <div className="mt-2 overflow-x-auto" role="region" aria-label={copy.labelInstallations} tabIndex={0}>
        <table className="min-w-full text-left text-xs">
          <caption className="sr-only">{copy.labelInstallations}</caption>
          <thead>
            <tr className="border-b border-[#e3ebf5] text-[#4e5c73]">
              <th scope="col" className="px-2 py-2 font-bold">
                #
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnHash}
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnLedger}
              </th>
              <th scope="col" className="px-2 py-2 font-bold">
                {copy.columnSource}
              </th>
            </tr>
          </thead>
          <tbody>
            {report.installations.map((row: InstallationRecord) => (
              <tr key={`i-${row.index}`} id={`installation-${row.index}`} className="border-b border-[#e3ebf5] align-top">
                <td className="px-2 py-2 font-mono">{row.index}</td>
                <td className="break-all px-2 py-2 font-mono">{formatWasmHash(row.wasmHash)}</td>
                <td className="px-2 py-2 font-mono">{formatLedger(row.ledger)}</td>
                <td className="break-words px-2 py-2">{row.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-sm text-[#4e5c73]">
        <p className="font-bold text-[#172033]">{copy.exclusionsTitle}</p>
        {report.collapsedDeployments + report.collapsedInstallations === 0 ? (
          <p>{copy.noExclusions}</p>
        ) : (
          <ul className="list-disc pl-5">
            <li>
              {copy.collapsedDeployments}: {report.collapsedDeployments}
            </li>
            <li>
              {copy.collapsedInstallations}: {report.collapsedInstallations}
            </li>
          </ul>
        )}
      </div>
    </Card>
  );
}
