import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/transaction-dependencies/copy";
import {
  formatAccount,
  formatAssetLabel,
  formatReason,
  formatUnresolved
} from "@/features/transaction-dependencies/lib/format";
import type { DependencyOrderResult, ResultKind } from "@/features/transaction-dependencies/types";

const wrapStyle = { minWidth: 0, overflowWrap: "anywhere" as const };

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
          <ol className="space-y-3" style={wrapStyle}>
            {order.unresolved.map((item) => (
              <li
                key={`${item.kind}-${item.draftId}-${item.operationIndex}-${item.account}`}
                className="rounded-md border border-[#e3ebf5] p-3"
                style={wrapStyle}
              >
                <DataList
                  items={[
                    { label: copy.columnFinding, value: formatUnresolved(item) },
                    { label: copy.columnAccount, value: formatAccount(item.account), mono: true },
                    { label: copy.columnAsset, value: formatAssetLabel(item.asset) },
                    {
                      label: copy.columnSource,
                      value: (
                        <>
                          <DraftLink draftId={item.draftId} />
                          <span className="ml-2 text-xs text-[#68758a]">
                            {copy.operationPosition(item.draftId, item.operationIndex)}
                          </span>
                        </>
                      )
                    }
                  ]}
                />
              </li>
            ))}
          </ol>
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
          <ol aria-label={copy.edgesCaption} className="space-y-3" style={wrapStyle}>
            {order.edges.map((edge) => (
              <li
                key={`${edge.from}-${edge.to}-${edge.reason}-${edge.account}-${edge.asset?.key ?? ""}`}
                className="rounded-md border border-[#e3ebf5] p-3"
                style={wrapStyle}
              >
                <DataList
                  items={[
                    { label: copy.columnFrom, value: <DraftLink draftId={edge.from} /> },
                    { label: copy.columnTo, value: <DraftLink draftId={edge.to} /> },
                    { label: copy.columnReason, value: formatReason(edge.reason) },
                    { label: copy.columnAccount, value: formatAccount(edge.account), mono: true }
                  ]}
                />
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-[#68758a]">{copy.noEdges}</p>
        )}
      </Card>
    </div>
  );
}
