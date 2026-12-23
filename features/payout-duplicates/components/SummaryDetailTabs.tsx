"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { copy } from "@/features/payout-duplicates/copy";

const TABS = ["summary", "detail"] as const;
type TabId = (typeof TABS)[number];

export function SummaryDetailTabs({
  summary,
  detail
}: {
  summary: ReactNode;
  detail: ReactNode;
}) {
  const baseId = useId();
  const [active, setActive] = useState<TabId>("summary");

  function selectTab(tab: TabId) {
    setActive(tab);
    queueMicrotask(() => {
      document.getElementById(`${baseId}-${tab}`)?.focus();
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.indexOf(active);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectTab(TABS[(index + 1) % TABS.length]);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectTab(TABS[(index - 1 + TABS.length) % TABS.length]);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectTab("summary");
    } else if (event.key === "End") {
      event.preventDefault();
      selectTab("detail");
    }
  }

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={copy.tabsLabel}
        className="flex flex-wrap gap-2"
        onKeyDown={onKeyDown}
      >
        {TABS.map((tab) => {
          const selected = tab === active;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`${baseId}-${tab}`}
              aria-selected={selected}
              aria-controls={`${baseId}-${tab}-panel`}
              tabIndex={selected ? 0 : -1}
              className={`min-h-11 rounded-md border px-4 py-2 text-sm font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] ${
                selected
                  ? "border-[#47a8c7] bg-[#e0f6ff] text-[#146783]"
                  : "border-[#c7d6e8] bg-white/70 text-[#172033]"
              }`}
              onClick={() => selectTab(tab)}
            >
              {tab === "summary" ? copy.summaryTab : copy.detailTab}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-${active}-panel`}
        aria-labelledby={`${baseId}-${active}`}
        tabIndex={0}
        className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
      >
        {active === "summary" ? summary : detail}
      </div>
    </div>
  );
}
