"use client";

import { useRef, type KeyboardEvent } from "react";
import { copy } from "@/features/response-shapes/copy";

export type ResultView = "summary" | "sampling" | "comparison";

const VIEWS: { id: ResultView; label: string }[] = [
  { id: "summary", label: copy.summaryTab },
  { id: "sampling", label: copy.samplingTab },
  { id: "comparison", label: copy.comparisonTab }
];

export function ViewTabs({
  value,
  onChange
}: {
  value: ResultView;
  onChange: (view: ResultView) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  function move(delta: number) {
    const index = VIEWS.findIndex((view) => view.id === value);
    const next = VIEWS[(index + delta + VIEWS.length) % VIEWS.length];
    onChange(next.id);
    const button = listRef.current?.querySelector<HTMLButtonElement>(`#tab-${next.id}`);
    button?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      onChange("summary");
      listRef.current?.querySelector<HTMLButtonElement>("#tab-summary")?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      onChange("comparison");
      listRef.current?.querySelector<HTMLButtonElement>("#tab-comparison")?.focus();
    }
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={copy.viewsLabel}
      onKeyDown={onKeyDown}
      className="flex flex-wrap gap-2"
    >
      {VIEWS.map((view) => {
        const selected = view.id === value;
        return (
          <button
            key={view.id}
            id={`tab-${view.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`panel-${view.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(view.id)}
            className={
              selected
                ? "min-h-11 rounded-md border border-black/10 bg-[#ff8b7a] px-4 py-2 text-sm font-extrabold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] focus-visible:ring-offset-2"
                : "min-h-11 rounded-md border border-black/10 bg-[#d9f4ff] px-4 py-2 text-sm font-extrabold text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] focus-visible:ring-offset-2"
            }
          >
            {view.label}
          </button>
        );
      })}
    </div>
  );
}
