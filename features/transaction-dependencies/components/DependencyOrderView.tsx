import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/transaction-dependencies/copy";
import {
  formatAccount,
  formatAssetLabel,
  formatReason,
  formatUnresolved
} from "@/features/transaction-dependencies/lib/format";
import type { DependencyOrderResult, ResultKind } from "@/features/transaction-dependencies/types";

function DraftLink({ draftId }: { draftId: string }) {
  return (
    <a
      href={`#${copy.draftAnchor(draftId)}`}
      className="font-semibold text-[#146783] underline decoration-[#82cbe3] underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] focus-visible:ring-offset-2"
    >
      {copy.jumpToDraft(draftId)}
    </a>
  );
}

export function DependencyOrderView({
  order,
  resultKind
}: {
  order: DependencyOrderResult;
  resultKind: ResultKind;
}) {
  return (
    <div className="space-y-4">
      {resultKind === "empty" ? (
        <StatusMessage
          type="info"
          title={copy.emptyResultTitle}
          description={copy.emptyResultDescription}
        />
      ) : null}

      {resultKind === "incomplete" ? (
        <StatusMessage
          type="warning"
          title={copy.incompleteTitle}
          description={copy.incompleteDescription}
        />
      ) : null}

      {order.cycles.length ? (
        <StatusMessage
          type="error"
          title={copy.cycleTitle}
          description={
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {order.cycles.map((cycle) => (
                <li key={cycle.join("-")}>{copy.cyclePath(cycle)}</li>
              ))}
            </ul>
          }
        />
      ) : null}

      {order.unresolved.length ? (
        <Card>
          <CardHeader>
            <CardTitle>{copy.unresolvedTitle}</CardTitle>
          </CardHeader>
          <p className="mb-3 text-sm leading-6 text-[#4e5c73]">{copy.unresolvedDescription}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <caption className="sr-only">{copy.unresolvedTitle}</caption>
              <thead>
                <tr className="border-b border-[#e3ebf5]">
                  <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                    {copy.columnFinding}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                    {copy.columnAccount}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                    {copy.columnAsset}
                  </th>
                  <th scope="col" className="py-2 font-bold text-[#4e5c73]">
                    {copy.columnSource}
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.unresolved.map((item) => (
                  <tr
                    key={`${item.kind}-${item.draftId}-${item.operationIndex}-${item.account}`}
                    className="border-b border-[#f0f4f9] last:border-0"
                  >
                    <th scope="row" className="py-3 pr-3 font-semibold text-[#172033]">
                      {formatUnresolved(item)}
                    </th>
                    <td className="py-3 pr-3 font-mono text-xs">{formatAccount(item.account)}</td>
                    <td className="py-3 pr-3 text-[#4e5c73]">{formatAssetLabel(item.asset)}</td>
                    <td className="py-3">
                      <DraftLink draftId={item.draftId} />
                      <span className="ml-2 text-xs text-[#68758a]">
                        {copy.operationPosition(item.draftId, item.operationIndex)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{copy.orderedTitle}</CardTitle>
        </CardHeader>
        {order.ordered.length ? (
          <ol className="list-decimal space-y-2 pl-5 text-sm text-[#172033]">
            {order.ordered.map((draftId) => (
              <li key={draftId}>
                <DraftLink draftId={draftId} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-[#68758a]">{copy.orderedEmpty}</p>
        )}
        <p className="mt-3 text-xs leading-5 text-[#68758a]">{copy.orderedCaption}</p>
      </Card>

      {order.blocked.length ? (
        <Card>
          <CardHeader>
            <CardTitle>{copy.blockedTitle}</CardTitle>
          </CardHeader>
          <p className="mb-2 text-sm text-[#4e5c73]">{copy.blockedDescription}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {order.blocked.map((draftId) => (
              <li key={draftId}>
                <DraftLink draftId={draftId} />
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{copy.detailTitle}</CardTitle>
        </CardHeader>
        <h3 className="mb-2 text-sm font-bold text-[#172033]">{copy.edgesTitle}</h3>
        {order.edges.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
              <caption className="sr-only">{copy.edgesCaption}</caption>
              <thead>
                <tr className="border-b border-[#e3ebf5]">
                  <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                    {copy.columnFrom}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                    {copy.columnTo}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold text-[#4e5c73]">
                    {copy.columnReason}
                  </th>
                  <th scope="col" className="py-2 font-bold text-[#4e5c73]">
                    {copy.columnAccount}
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.edges.map((edge) => (
                  <tr
                    key={`${edge.from}-${edge.to}-${edge.reason}-${edge.account}-${edge.asset?.key ?? ""}`}
                    className="border-b border-[#f0f4f9] last:border-0"
                  >
                    <th scope="row" className="py-3 pr-3">
                      <DraftLink draftId={edge.from} />
                    </th>
                    <td className="py-3 pr-3">
                      <DraftLink draftId={edge.to} />
                    </td>
                    <td className="py-3 pr-3 text-[#4e5c73]">{formatReason(edge.reason)}</td>
                    <td className="py-3 font-mono text-xs">{formatAccount(edge.account)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#68758a]">{copy.noEdges}</p>
        )}
      </Card>
    </div>
  );
}
