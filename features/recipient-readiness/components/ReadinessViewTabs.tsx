"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { copy } from "@/features/recipient-readiness/copy";

export type ReadinessView = "summary" | "detail";

const VIEWS: ReadinessView[] = ["summary", "detail"];

export function ReadinessViewTabs({
  view,
  onViewChange,
  summary,
  detail
}: {
  view: ReadinessView;
  onViewChange: (view: ReadinessView) => void;
  summary: ReactNode;
  detail: ReactNode;
}) {
  const baseId = useId();
  const tabRefs = useRef<Record<ReadinessView, HTMLButtonElement | null>>({
    summary: null,
    detail: null
  });

  function move(next: ReadinessView) {
    onViewChange(next);
    tabRefs.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = VIEWS.indexOf(view);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(VIEWS[(index + 1) % VIEWS.length]);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(VIEWS[(index - 1 + VIEWS.length) % VIEWS.length]);
    } else if (event.key === "Home") {
      event.preventDefault();
      move("summary");
    } else if (event.key === "End") {
      event.preventDefault();
      move("detail");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 text-sm">
        <a
          href={`#${baseId}-summary`}
          className="font-bold text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
          onClick={() => onViewChange("summary")}
        >
          {copy.skipToSummary}
        </a>
        <a
          href={`#${baseId}-detail`}
          className="font-bold text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
          onClick={() => onViewChange("detail")}
        >
          {copy.skipToDetail}
        </a>
      </div>

      <div
        role="tablist"
        aria-label={copy.viewsLabel}
        className="flex flex-wrap gap-2"
        onKeyDown={onKeyDown}
      >
        {VIEWS.map((item) => {
          const selected = view === item;
          return (
            <button
              key={item}
              ref={(node) => {
                tabRefs.current[item] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item}`}
              aria-selected={selected}
              aria-controls={`${baseId}-${item}`}
              tabIndex={selected ? 0 : -1}
              className={
                selected
                  ? "min-h-11 rounded-md border border-black/10 bg-[#ff8b7a] px-4 py-2 text-sm font-extrabold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] focus-visible:ring-offset-2"
                  : "min-h-11 rounded-md border border-black/10 bg-[#d9f4ff] px-4 py-2 text-sm font-extrabold text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] focus-visible:ring-offset-2"
              }
              onClick={() => onViewChange(item)}
            >
              {item === "summary" ? copy.summaryTab : copy.detailTab}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-summary`}
        aria-labelledby={`${baseId}-tab-summary`}
        hidden={view !== "summary"}
        tabIndex={0}
      >
        {summary}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-detail`}
        aria-labelledby={`${baseId}-tab-detail`}
        hidden={view !== "detail"}
        tabIndex={0}
      >
        {detail}
      </div>
    </div>
  );
}
