"use client";

import { useState } from "react";
import {
  COLOR_PALETTES,
  ThemeColors,
  ThemePalette,
} from "../utils/visualizerTypes";

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTheme: ThemePalette;
  customTheme: ThemePalette;
  onSelectPreset: (palette: ThemePalette) => void;
  onUpdateCustomColor: (key: keyof ThemeColors, value: string) => void;
  onApplyCustomTheme: () => void;
  onResetCustomTheme: () => void;
}

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: "bgMain", label: "Page Background" },
  { key: "bgPanel", label: "Panel / Card Surface" },
  { key: "bgInput", label: "Input / Editor Box" },
  { key: "border", label: "Borders & Dividers" },
  { key: "primary", label: "Primary Button" },
  { key: "primaryHover", label: "Button Hover" },
  { key: "accent", label: "Accent & Badges" },
  { key: "textMain", label: "Primary Text" },
  { key: "textMuted", label: "Muted Text" },
  { key: "codeText", label: "Editor Code Text" },
];

export default function ThemeSelectorModal({
  isOpen,
  onClose,
  activeTheme,
  customTheme,
  onSelectPreset,
  onUpdateCustomColor,
  onApplyCustomTheme,
  onResetCustomTheme,
}: ThemeSelectorModalProps) {
  const [tab, setTab] = useState<"presets" | "custom">("presets");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  if (!isOpen) return null;

  const categories = ["All", "Dark", "Cold", "Nature", "Popular"];
  const filteredPalettes =
    categoryFilter === "All"
      ? COLOR_PALETTES
      : COLOR_PALETTES.filter((p) => p.category === categoryFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl border shadow-2xl flex flex-col"
        style={{
          backgroundColor: "var(--vz-panel)",
          borderColor: "var(--vz-border)",
          color: "var(--vz-text-main)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between gap-3 px-5 py-4 border-b"
          style={{ borderColor: "var(--vz-border)" }}
        >
          <div>
            <h2 className="text-base sm:text-lg font-bold">
              Color Palette Studio
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: "var(--vz-text-muted)" }}
            >
              Select a Color Hunt preset or customize every color yourself
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition hover:opacity-85"
            style={{
              backgroundColor: "var(--vz-input)",
              borderColor: "var(--vz-border)",
            }}
          >
            Close ✕
          </button>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b"
          style={{
            backgroundColor: "var(--vz-input)",
            borderColor: "var(--vz-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("presets")}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor:
                  tab === "presets" ? "var(--vz-primary)" : "transparent",
                color: tab === "presets" ? "#FFFFFF" : "var(--vz-text-muted)",
              }}
            >
              Preset Palettes ({COLOR_PALETTES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("custom")}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor:
                  tab === "custom" ? "var(--vz-primary)" : "transparent",
                color: tab === "custom" ? "#FFFFFF" : "var(--vz-text-muted)",
              }}
            >
              Custom Palette
            </button>
          </div>

          {tab === "presets" && (
            <div className="flex flex-wrap items-center gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer"
                  style={{
                    backgroundColor:
                      categoryFilter === cat
                        ? "var(--vz-primary)"
                        : "var(--vz-panel)",
                    borderColor:
                      categoryFilter === cat
                        ? "var(--vz-accent)"
                        : "var(--vz-border)",
                    color:
                      categoryFilter === cat
                        ? "#FFFFFF"
                        : "var(--vz-text-muted)",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {tab === "presets" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredPalettes.map((palette) => {
                const isSelected = activeTheme.id === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() => onSelectPreset(palette)}
                    className="group text-left rounded-xl border p-3 transition cursor-pointer flex flex-col gap-2.5"
                    style={{
                      backgroundColor: "var(--vz-input)",
                      borderColor: isSelected
                        ? "var(--vz-accent)"
                        : "var(--vz-border)",
                      boxShadow: isSelected
                        ? "0 0 0 2px var(--vz-accent)"
                        : "none",
                    }}
                  >
                    <div className="h-20 w-full rounded-lg overflow-hidden flex flex-col border border-black/15">
                      {palette.preview.map((hex, i) => (
                        <div
                          key={i}
                          className="flex-1 w-full flex items-center justify-end px-2"
                          style={{ backgroundColor: hex }}
                        >
                          <span className="opacity-0 group-hover:opacity-100 transition text-[10px] font-mono bg-black/60 text-white px-1.5 rounded">
                            {hex}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold">{palette.name}</div>
                        <div
                          className="text-[11px]"
                          style={{ color: "var(--vz-text-muted)" }}
                        >
                          {palette.category}
                        </div>
                      </div>
                      {isSelected && (
                        <span
                          className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: "var(--vz-primary)" }}
                        >
                          Active
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COLOR_FIELDS.map(({ key, label }) => {
                  const hexValue = customTheme.colors[key];
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-xl border p-3"
                      style={{
                        backgroundColor: "var(--vz-input)",
                        borderColor: "var(--vz-border)",
                      }}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {label}
                        </div>
                        <div
                          className="font-mono text-[11px] uppercase"
                          style={{ color: "var(--vz-text-muted)" }}
                        >
                          {hexValue}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="text"
                          value={hexValue}
                          onChange={(e) =>
                            onUpdateCustomColor(key, e.target.value)
                          }
                          maxLength={7}
                          className="w-20 rounded-lg border px-2 py-1 font-mono text-xs uppercase focus:outline-none"
                          style={{
                            backgroundColor: "var(--vz-panel)",
                            borderColor: "var(--vz-border)",
                            color: "var(--vz-text-main)",
                          }}
                        />
                        <input
                          type="color"
                          value={
                            /^#[0-9A-Fa-f]{6}$/.test(hexValue)
                              ? hexValue
                              : "#000000"
                          }
                          onChange={(e) =>
                            onUpdateCustomColor(key, e.target.value)
                          }
                          className="h-8 w-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t"
                style={{ borderColor: "var(--vz-border)" }}
              >
                <button
                  type="button"
                  onClick={onResetCustomTheme}
                  className="rounded-xl border px-3.5 py-2 text-xs font-medium cursor-pointer transition hover:opacity-85"
                  style={{
                    backgroundColor: "var(--vz-input)",
                    borderColor: "var(--vz-border)",
                    color: "var(--vz-text-muted)",
                  }}
                >
                  Reset Default Custom
                </button>
                <button
                  type="button"
                  onClick={onApplyCustomTheme}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer transition hover:opacity-90"
                  style={{ backgroundColor: "var(--vz-primary)" }}
                >
                  Apply Custom Palette
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
