"use client";

import { useCallback, useState, type KeyboardEvent } from "react";

/** Keyboard selection for the summary list and detail pane. */
export function useSummaryDetail(itemIds: string[]) {
  const [selectedId, setSelectedId] = useState<string | null>(itemIds[0] ?? null);

  const select = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const move = useCallback(
    (delta: number) => {
      if (itemIds.length === 0) return;
      const current = selectedId ? itemIds.indexOf(selectedId) : 0;
      const next = Math.min(itemIds.length - 1, Math.max(0, (current === -1 ? 0 : current) + delta));
      setSelectedId(itemIds[next] ?? null);
    },
    [itemIds, selectedId]
  );

  const onSummaryKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Home") {
        event.preventDefault();
        if (itemIds[0]) setSelectedId(itemIds[0]);
      } else if (event.key === "End") {
        event.preventDefault();
        const last = itemIds[itemIds.length - 1];
        if (last) setSelectedId(last);
      }
    },
    [itemIds, move]
  );

  const onDetailKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      const summary = document.getElementById("metadata-history-summary");
      summary?.focus();
    }
  }, []);

  return { selectedId: selectedId && itemIds.includes(selectedId) ? selectedId : itemIds[0] ?? null, select, onSummaryKeyDown, onDetailKeyDown };
}
