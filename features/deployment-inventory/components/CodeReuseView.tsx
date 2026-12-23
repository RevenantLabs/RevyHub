import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/deployment-inventory/copy";
import {
  formatConflict,
  formatPhase,
  formatSource,
  formatWasmHash
} from "@/features/deployment-inventory/lib/format";
import type { InventoryFinding } from "@/features/deployment-inventory/types";

function findingTitle(finding: InventoryFinding): string {
  switch (finding.kind) {
    case "reuse":
      return copy.findingReuse;
    case "missing_installation":
      return copy.findingMissing;
    case "conflict":
      return copy.findingConflict;
    case "code_changed":
      return copy.findingChanged;
    case "orphan_installation":
      return copy.findingOrphan;
    case "current_code_unknown":
      return copy.findingUnknownCurrent;
  }
}

function findingTone(finding: InventoryFinding): "success" | "info" | "warning" | "danger" | "muted" {
  if (finding.kind === "reuse") return "info";
  if (finding.kind === "code_changed") return "warning";
  if (finding.kind === "conflict" || finding.kind === "missing_installation") return "danger";
  return "muted";
}

function findingBody(finding: InventoryFinding): string {
  switch (finding.kind) {
    case "reuse":
      return `${formatWasmHash(finding.wasmHash)} · ${formatPhase(finding.phase)} · ${finding.contractIds.join(", ")}`;
    case "missing_installation":
      return `${finding.contractId} · ${formatWasmHash(finding.wasmHash)} · ${formatPhase(finding.phase)}`;
    case "conflict":
      return `${formatConflict(finding.conflict)}${finding.contractId ? ` · ${finding.contractId}` : ""}${
        finding.wasmHash ? ` · ${formatWasmHash(finding.wasmHash)}` : ""
      }`;
    case "code_changed":
      return `${finding.contractId} · deployment ${formatWasmHash(finding.deploymentHash)} → current ${formatWasmHash(
        finding.currentHash
      )}`;
    case "orphan_installation":
      return formatWasmHash(finding.wasmHash);
    case "current_code_unknown":
      return finding.contractId;
  }
}

export function CodeReuseView({ findings }: { findings: InventoryFinding[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle id="code-reuse">{copy.reuseTitle}</CardTitle>
      </CardHeader>
      <p className="mb-4 text-sm leading-6 text-[#4e5c73]">{copy.reuseDescription}</p>
      {findings.length === 0 ? (
        <p className="text-sm text-[#4e5c73]">{copy.noFindings}</p>
      ) : (
        <ol className="space-y-3">
          {findings.map((finding, ordinal) => (
            <li
              key={`${finding.kind}-${ordinal}`}
              className="space-y-2 rounded-md border border-[#e3ebf5] bg-white/60 px-3 py-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={findingTone(finding)}>{findingTitle(finding)}</Badge>
              </div>
              <p className="break-all font-mono text-xs text-[#172033]">{findingBody(finding)}</p>
              <ul className="space-y-1 text-xs text-[#4e5c73]">
                {finding.sources.map((source) => (
                  <li key={`${source.collection}-${source.index}-${source.source}`}>
                    <a
                      className="underline decoration-[#82cbe3] underline-offset-2"
                      href={`#${source.collection === "deployments" ? "deployment" : "installation"}-${source.index}`}
                    >
                      {formatSource(source)}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
