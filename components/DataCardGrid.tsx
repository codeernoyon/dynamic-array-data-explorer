"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatCellValue } from "../utils/arrayParserUtils";
import { DynamicRecord } from "../utils/visualizerTypes";

interface IndexedRecord {
  item: DynamicRecord;
  index: number;
}

interface DataCardGridProps {
  filteredRecords: IndexedRecord[];
  searchTerm: string;
  editingIndex: number | null;
  draftRecord: Record<string, string>;
  onChangeDraftField: (key: string, val: string) => void;
  onStartEdit: (index: number, item: DynamicRecord) => void;
  onSaveEdit: (index: number) => void;
  onCancelEdit: () => void;
}

export default function DataCardGrid({
  filteredRecords,
  searchTerm,
  editingIndex,
  draftRecord,
  onChangeDraftField,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
}: DataCardGridProps) {
  const [cardColumns, setCardColumns] = useState<1 | 2 | 3>(3);
  const cardGridRef = useRef<HTMLDivElement | null>(null);

  const evaluateCardOverflow = useCallback(() => {
    if (!cardGridRef.current) return;

    const cards = Array.from(
      cardGridRef.current.querySelectorAll<HTMLElement>(
        "[data-visualizer-card='true']",
      ),
    );
    if (cards.length === 0) return;

    const maxComfortableHeight = Math.max(460, window.innerHeight * 0.78);
    const hasOverflowingCard = cards.some((card) => {
      const rect = card.getBoundingClientRect();
      const horizontalOverflow = card.scrollWidth > card.clientWidth + 2;
      const verticalOverflow =
        card.scrollHeight > maxComfortableHeight ||
        rect.height > maxComfortableHeight;
      return horizontalOverflow || verticalOverflow;
    });

    if (hasOverflowingCard) {
      setCardColumns((prev) => (prev === 3 ? 2 : prev === 2 ? 1 : 1));
    }
  }, []);

  useEffect(() => {
    setCardColumns(3);
  }, [filteredRecords, searchTerm, editingIndex]);

  useEffect(() => {
    if (!cardGridRef.current) return;

    const rafId = requestAnimationFrame(() => {
      evaluateCardOverflow();
    });

    const observer = new ResizeObserver(() => {
      evaluateCardOverflow();
    });

    observer.observe(cardGridRef.current);
    for (const el of Array.from(
      cardGridRef.current.querySelectorAll<HTMLElement>(
        "[data-visualizer-card='true']",
      ),
    )) {
      observer.observe(el);
    }

    window.addEventListener("resize", evaluateCardOverflow);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", evaluateCardOverflow);
    };
  }, [cardColumns, filteredRecords, editingIndex, evaluateCardOverflow]);

  const cardGridClass =
    cardColumns === 1
      ? "grid-cols-1"
      : cardColumns === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3";

  return (
    <div ref={cardGridRef} className={`grid gap-4 ${cardGridClass}`}>
      {filteredRecords.map(({ item, index }) => {
        const entries = Object.entries(item);
        const primaryEntry = entries[0];
        const secondaryEntry = entries[1];
        const restEntries = entries.slice(2);
        const isEditing = editingIndex === index;

        return (
          <article
            key={index}
            data-visualizer-card="true"
            className="group relative overflow-hidden rounded-2xl border flex flex-col justify-between shadow-xl transition"
            style={{
              backgroundColor: "var(--vz-panel)",
              borderColor: "var(--vz-border)",
            }}
          >
            <div
              className="h-1 w-full"
              style={{
                background: `linear-gradient(90deg, var(--vz-primary), var(--vz-accent))`,
              }}
            />

            <div className="p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs font-medium"
                  style={{
                    backgroundColor: "var(--vz-input)",
                    borderColor: "var(--vz-border)",
                    color: "var(--vz-accent)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--vz-accent)" }}
                  />
                  {primaryEntry
                    ? `${primaryEntry[0]}: ${formatCellValue(primaryEntry[1])}`
                    : `item #${index + 1}`}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="rounded-lg border px-2 py-0.5 font-mono text-xs"
                    style={{
                      backgroundColor: "var(--vz-input)",
                      borderColor: "var(--vz-border)",
                      color: "var(--vz-text-muted)",
                    }}
                  >
                    #{index + 1}
                  </span>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => onStartEdit(index, item)}
                      className="rounded-lg border px-2.5 py-0.5 text-xs font-medium transition cursor-pointer hover:opacity-85"
                      style={{
                        backgroundColor: "var(--vz-input)",
                        borderColor: "var(--vz-border)",
                        color: "var(--vz-accent)",
                      }}
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>

              {isEditing ? (
                <div
                  className="space-y-2.5 rounded-xl border p-3"
                  style={{
                    backgroundColor: "var(--vz-input)",
                    borderColor: "var(--vz-border)",
                  }}
                >
                  {entries.map(([key]) => (
                    <div key={key} className="space-y-1">
                      <label
                        className="block font-mono text-xs"
                        style={{ color: "var(--vz-accent)" }}
                      >
                        {key}
                      </label>
                      <input
                        type="text"
                        value={draftRecord[key] ?? ""}
                        onChange={(e) =>
                          onChangeDraftField(key, e.target.value)
                        }
                        className="w-full rounded-lg border px-3 py-1.5 text-xs sm:text-sm focus:outline-none"
                        style={{
                          backgroundColor: "var(--vz-panel)",
                          borderColor: "var(--vz-border)",
                          color: "var(--vz-text-main)",
                        }}
                      />
                    </div>
                  ))}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={onCancelEdit}
                      className="rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer hover:opacity-85"
                      style={{
                        backgroundColor: "var(--vz-panel)",
                        borderColor: "var(--vz-border)",
                        color: "var(--vz-text-muted)",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => onSaveEdit(index)}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-white transition cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: "var(--vz-primary)" }}
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {secondaryEntry && (
                    <div
                      className="rounded-xl border px-3.5 py-2.5"
                      style={{
                        backgroundColor: "var(--vz-input)",
                        borderColor: "var(--vz-border)",
                      }}
                    >
                      <div
                        className="text-[11px] font-mono uppercase tracking-wider"
                        style={{ color: "var(--vz-accent)" }}
                      >
                        {secondaryEntry[0]}
                      </div>
                      <h2 className="mt-0.5 text-base sm:text-lg font-bold leading-snug break-words">
                        {formatCellValue(secondaryEntry[1])}
                      </h2>
                    </div>
                  )}

                  {restEntries.length > 0 && (
                    <div
                      className="divide-y rounded-xl border overflow-hidden"
                      style={{
                        backgroundColor: "var(--vz-input)",
                        borderColor: "var(--vz-border)",
                      }}
                    >
                      {restEntries.map(([key, val]) => (
                        <div
                          key={key}
                          className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 px-3.5 py-2 transition"
                          style={{ borderColor: "var(--vz-border)" }}
                        >
                          <span
                            className="font-mono text-xs shrink-0"
                            style={{ color: "var(--vz-text-muted)" }}
                          >
                            {key}
                          </span>
                          <span className="text-xs sm:text-sm font-medium sm:text-right break-words">
                            {formatCellValue(val)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
