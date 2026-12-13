"use client";

import { ThemePalette } from "../utils/visualizerTypes";

interface HeaderBarProps {
  fieldsCount: number;
  recordsCount: number;
  showingCount: number;
  activeTheme: ThemePalette;
  onOpenThemeModal: () => void;
}

export default function HeaderBar({
  fieldsCount,
  recordsCount,
  showingCount,
  activeTheme,
  onOpenThemeModal,
}: HeaderBarProps) {
  return (
    <header
      className="rounded-2xl border backdrop-blur-xl p-4 sm:p-6 shadow-2xl"
      style={{
        backgroundColor: "var(--vz-panel)",
        borderColor: "var(--vz-border)",
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--vz-input)",
                borderColor: "var(--vz-border)",
                color: "var(--vz-accent)",
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: "var(--vz-accent)" }}
              />
              Dynamic Array Visualizer Studio
            </span>

            <button
              type="button"
              onClick={onOpenThemeModal}
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer transition hover:opacity-90"
              style={{
                backgroundColor: "var(--vz-primary)",
                borderColor: "var(--vz-accent)",
                color: "#FFFFFF",
              }}
            >
              <span className="flex items-center -space-x-1">
                {activeTheme.preview.slice(0, 3).map((hex, i) => (
                  <span
                    key={i}
                    className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </span>
              <span>Palette: {activeTheme.name}</span>
            </button>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight">
            Array Code to Table & Card Visualizer
          </h1>
          <p
            className="text-xs sm:text-sm max-w-2xl"
            style={{ color: "var(--vz-text-muted)" }}
          >
            Paste code, upload a .json file, or fetch from an API endpoint—view
            in Table or Card mode, edit inline, and copy updated code.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
          <div
            className="rounded-xl border px-3.5 py-2.5"
            style={{
              backgroundColor: "var(--vz-input)",
              borderColor: "var(--vz-border)",
            }}
          >
            <div
              className="text-[11px] uppercase tracking-wider"
              style={{ color: "var(--vz-text-muted)" }}
            >
              Fields
            </div>
            <div className="mt-0.5 font-mono text-base sm:text-lg font-semibold">
              {fieldsCount}
            </div>
          </div>

          <div
            className="rounded-xl border px-3.5 py-2.5"
            style={{
              backgroundColor: "var(--vz-input)",
              borderColor: "var(--vz-border)",
            }}
          >
            <div
              className="text-[11px] uppercase tracking-wider"
              style={{ color: "var(--vz-text-muted)" }}
            >
              Records
            </div>
            <div
              className="mt-0.5 font-mono text-base sm:text-lg font-semibold"
              style={{ color: "var(--vz-accent)" }}
            >
              {recordsCount}
            </div>
          </div>

          <div
            className="rounded-xl border px-3.5 py-2.5"
            style={{
              backgroundColor: "var(--vz-input)",
              borderColor: "var(--vz-border)",
            }}
          >
            <div
              className="text-[11px] uppercase tracking-wider"
              style={{ color: "var(--vz-text-muted)" }}
            >
              Showing
            </div>
            <div
              className="mt-0.5 font-mono text-base sm:text-lg font-semibold"
              style={{ color: "var(--vz-code-text)" }}
            >
              {showingCount}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
