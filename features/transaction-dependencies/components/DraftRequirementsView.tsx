import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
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
          >
            <h3
              id={`${copy.draftAnchor(draft.id)}-title`}
              className="text-sm font-bold text-[#172033]"
            >
              {draft.id}
            </h3>
            <p className="mt-1 font-mono text-xs text-[#4e5c73]">{formatAccount(draft.sourceAccount)}</p>

            {draft.operations.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                  <caption className="sr-only">
                    {copy.requirementsCaption}: {draft.id}
                  </caption>
                  <thead>
                    <tr className="border-b border-[#e3ebf5]">
                      <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                        {copy.columnOperation}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                        {copy.columnType}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                        {copy.columnAccount}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                        {copy.columnAsset}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                        {copy.columnAmount}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                        {copy.columnRequires}
                      </th>
                      <th scope="col" className="py-2 font-bold text-[#4e5c73]">
                        {copy.columnProduces}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.operations.map((operation) => (
                      <tr key={operation.index} className="border-b border-[#f0f4f9] last:border-0">
                        <th scope="row" className="py-3 pr-3 font-semibold text-[#172033]">
                          {copy.operationPosition(draft.id, operation.index)}
                        </th>
                        <td className="py-3 pr-3 text-[#4e5c73]">
                          {formatOperationType(operation.type)}
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs text-[#172033]">
                          {operation.destination
                            ? formatAccount(operation.destination)
                            : formatAccount(operation.sourceAccount)}
                        </td>
                        <td className="py-3 pr-3 text-[#4e5c73]">{formatAssetLabel(operation.asset)}</td>
                        <td className="py-3 pr-3 font-mono text-xs text-[#172033]">
                          {formatAmount(operation.amount ?? operation.limit ?? operation.startingBalance)}
                        </td>
                        <td className="py-3 pr-3 text-[#4e5c73]">
                          {operation.requires.map((item) => formatRequirement(item)).join("; ")}
                        </td>
                        <td className="py-3 text-[#4e5c73]">
                          {operation.produces.length
                            ? operation.produces.map((item) => formatProduction(item)).join("; ")
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
