import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/transaction-dependencies/copy";
import {
  formatAccount,
  formatAmount,
  formatAssetLabel,
  formatOperationType,
  formatProduction,
  formatRequirement
} from "@/features/transaction-dependencies/lib/format";
import type { DraftRequirements } from "@/features/transaction-dependencies/types";

const wrapStyle = { minWidth: 0, overflowWrap: "anywhere" as const };

export function DraftRequirementsView({ drafts }: { drafts: readonly DraftRequirements[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.requirementsTitle}</CardTitle>
      </CardHeader>
      <div className="space-y-6">
        {drafts.map((draft) => (
          <section
            key={draft.id}
            id={copy.draftAnchor(draft.id)}
            tabIndex={-1}
            className="scroll-mt-4 rounded-md border border-[#e3ebf5] p-4"
            aria-labelledby={`${copy.draftAnchor(draft.id)}-title`}
            style={wrapStyle}
          >
            <h3
              id={`${copy.draftAnchor(draft.id)}-title`}
              className="text-sm font-bold text-[#172033]"
            >
              {draft.id}
            </h3>
            <p className="mt-1 font-mono text-xs text-[#4e5c73]">{formatAccount(draft.sourceAccount)}</p>

            {draft.operations.length ? (
              <ol
                aria-label={`${copy.requirementsCaption}: ${draft.id}`}
                className="mt-3 space-y-3"
                style={wrapStyle}
              >
                {draft.operations.map((operation) => (
                  <li
                    key={operation.index}
                    className="rounded-md border border-[#e3ebf5] p-3"
                    style={wrapStyle}
                  >
                    <DataList
                      items={[
                        {
                          label: copy.columnOperation,
                          value: copy.operationPosition(draft.id, operation.index)
                        },
                        { label: copy.columnType, value: formatOperationType(operation.type) },
                        {
                          label: copy.columnAccount,
                          value: operation.destination
                            ? formatAccount(operation.destination)
                            : formatAccount(operation.sourceAccount),
                          mono: true
                        },
                        { label: copy.columnAsset, value: formatAssetLabel(operation.asset) },
                        {
                          label: copy.columnAmount,
                          value: formatAmount(
                            operation.amount ?? operation.limit ?? operation.startingBalance
                          ),
                          mono: true
                        },
                        {
                          label: copy.columnRequires,
                          value: operation.requires.map((item) => formatRequirement(item)).join("; ")
                        },
                        {
                          label: copy.columnProduces,
                          value: operation.produces.length
                            ? operation.produces.map((item) => formatProduction(item)).join("; ")
                            : "—"
                        }
                      ]}
                    />
                  </li>
                ))}
              </ol>
            ) : null}

            <div className="mt-3">
              <p className="text-xs font-bold uppercase tracking-wide text-[#4e5c73]">
                {copy.exclusionsTitle}
              </p>
              {draft.exclusions.length ? (
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
                  {draft.exclusions.map((item) => (
                    <li key={`${draft.id}-ex-${item.index}`}>
                      {copy.excludedOperation(item.index, item.type)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-[#68758a]">{copy.noExclusions}</p>
              )}
            </div>
          </section>
        ))}
      </div>
    </Card>
  );
}
