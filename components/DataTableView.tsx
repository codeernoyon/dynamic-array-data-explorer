"use client";

import { formatCellValue } from "../utils/arrayParserUtils";
import { DynamicRecord } from "../utils/visualizerTypes";

interface IndexedRecord {
  item: DynamicRecord;
  index: number;
}

interface DataTableViewProps {
  filteredRecords: IndexedRecord[];
  dynamicKeys: string[];
  editingIndex: number | null;
  draftRecord: Record<string, string>;
  onChangeDraftField: (key: string, val: string) => void;
  onStartEdit: (index: number, item: DynamicRecord) => void;
  onSaveEdit: (index: number) => void;
  onCancelEdit: () => void;
}

export default function DataTableView({
  filteredRecords,
  dynamicKeys,
  editingIndex,
  draftRecord,
  onChangeDraftField,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
}: DataTableViewProps) {
  return (
    <div
      className="w-full overflow-hidden rounded-2xl border shadow-2xl"
      style={{
        backgroundColor: "var(--vz-panel)",
        borderColor: "var(--vz-border)",
      }}
    >
      <div
        className="flex items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
        style={{
          backgroundColor: "var(--vz-input)",
          borderColor: "var(--vz-border)",
        }}
      >
        <div className="flex items-center gap-2 font-mono">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--vz-accent)" }}
          />
          <span>Dynamic Data Grid</span>
        </div>
        <span
          className="rounded-md border px-2.5 py-0.5 font-mono text-[11px]"
          style={{
            backgroundColor: "var(--vz-panel)",
            borderColor: "var(--vz-border)",
            color: "var(--vz-accent)",
          }}
        >
          {filteredRecords.length} rows × {dynamicKeys.length} cols
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr
              className="border-b text-[11px] font-mono uppercase tracking-wider"
              style={{
                backgroundColor: "var(--vz-input)",
                borderColor: "var(--vz-border)",
                color: "var(--vz-text-muted)",
              }}
            >
              <th
                className="py-3.5 px-4 border-r"
                style={{ borderColor: "var(--vz-border)" }}
              >
                #
              </th>
              {dynamicKeys.map((key) => (
                <th
                  key={key}
                  className="py-3.5 px-4 whitespace-nowrap border-r"
                  style={{
                    borderColor: "var(--vz-border)",
                    color: "var(--vz-text-main)",
                  }}
                >
                  {key}
                </th>
              ))}
              <th
                className="py-3.5 px-4 whitespace-nowrap text-right"
                style={{ color: "var(--vz-text-main)" }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody
            className="divide-y"
            style={{ borderColor: "var(--vz-border)" }}
          >
            {filteredRecords.map(({ item, index }) => {
              const isEditing = editingIndex === index;
              return (
                <tr
                  key={index}
                  className="transition"
                  style={{
                    backgroundColor: isEditing
                      ? "var(--vz-input)"
                      : "transparent",
                  }}
                >
                  <td
                    className="py-3 px-4 font-mono text-xs whitespace-nowrap border-r"
                    style={{
                      borderColor: "var(--vz-border)",
                      color: "var(--vz-text-muted)",
                    }}
                  >
                    <span
                      className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border px-1.5 text-[11px]"
                      style={{
                        backgroundColor: "var(--vz-input)",
                        borderColor: "var(--vz-border)",
                      }}
                    >
                      {index + 1}
                    </span>
                  </td>
                  {dynamicKeys.map((key, kIdx) => {
                    if (isEditing) {
                      return (
                        <td
                          key={`${index}-${key}`}
                          className="py-2 px-3 whitespace-nowrap border-r"
                          style={{ borderColor: "var(--vz-border)" }}
                        >
                          <input
                            type="text"
                            value={draftRecord[key] ?? ""}
                            onChange={(e) =>
                              onChangeDraftField(key, e.target.value)
                            }
                            className="w-36 rounded-lg border px-2.5 py-1.5 font-mono text-xs focus:outline-none"
                            style={{
                              backgroundColor: "var(--vz-panel)",
                              borderColor: "var(--vz-accent)",
                              color: "var(--vz-text-main)",
                            }}
                          />
                        </td>
                      );
                    }

                    const displayVal = formatCellValue(item[key]);
                    return (
                      <td
                        key={`${index}-${key}`}
                        className={`py-3 px-4 whitespace-nowrap border-r ${
                          kIdx === 1 ? "font-semibold" : ""
                        }`}
                        style={{
                          borderColor: "var(--vz-border)",
                          color:
                            kIdx === 0
                              ? "var(--vz-accent)"
                              : "var(--vz-text-main)",
                        }}
                      >
                        {kIdx === 0 ? (
                          <span
                            className="inline-block rounded-md border px-2 py-0.5 font-mono text-xs"
                            style={{
                              backgroundColor: "var(--vz-input)",
                              borderColor: "var(--vz-border)",
                            }}
                          >
                            {displayVal}
                          </span>
                        ) : (
                          displayVal
                        )}
                      </td>
                    );
                  })}
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSaveEdit(index)}
                          className="rounded-lg px-3 py-1 text-xs font-medium text-white shadow-sm transition cursor-pointer hover:opacity-90"
                          style={{ backgroundColor: "var(--vz-primary)" }}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={onCancelEdit}
                          className="rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer hover:opacity-85"
                          style={{
                            backgroundColor: "var(--vz-input)",
                            borderColor: "var(--vz-border)",
                            color: "var(--vz-text-muted)",
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onStartEdit(index, item)}
                        className="rounded-lg border px-3 py-1 text-xs font-medium transition cursor-pointer hover:opacity-85"
                        style={{
                          backgroundColor: "var(--vz-input)",
                          borderColor: "var(--vz-border)",
                          color: "var(--vz-accent)",
                        }}
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
