"use client";

import {
  ChangeEvent,
  CSSProperties,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  coerceEditedValue,
  extractArrayFromPayload,
  extractVariableName,
  formatCellValue,
  normalizeItemsToRecords,
  parseAnyArray,
  serializeRecordsToCode,
} from "../utils/arrayParserUtils";
import {
  COLOR_PALETTES,
  DEFAULT_CODE,
  DEFAULT_CUSTOM_PALETTE,
  DynamicRecord,
  ParseErrorDetail,
  ThemeColors,
  ThemePalette,
} from "../utils/visualizerTypes";
import CodeEditorPanel from "./CodeEditorPanel";
import DataCardGrid from "./DataCardGrid";
import DataTableView from "./DataTableView";
import HeaderBar from "./HeaderBar";
import ThemeSelectorModal from "./ThemeSelectorModal";

const STORAGE_THEME_KEY = "meter_visualizer_active_theme_v1";
const STORAGE_CUSTOM_KEY = "meter_visualizer_custom_theme_v1";

export default function MeterVisualizer() {
  const [rawCode, setRawCode] = useState<string>(DEFAULT_CODE);
  const initialResult = useMemo(() => parseAnyArray(DEFAULT_CODE), []);
  const [records, setRecords] = useState<DynamicRecord[]>(initialResult.data);
  const [parseError, setParseError] = useState<ParseErrorDetail | null>(
    initialResult.error,
  );
  const [viewMode, setViewMode] = useState<"table" | "card">("table");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const [apiUrl, setApiUrl] = useState<string>("");
  const [isFetchingApi, setIsFetchingApi] = useState<boolean>(false);
  const [apiStatusMsg, setApiStatusMsg] = useState<string>("");
  const [uploadedFileName, setUploadedFileName] = useState<string>("");

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftRecord, setDraftRecord] = useState<Record<string, string>>({});

  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);
  const [customTheme, setCustomTheme] = useState<ThemePalette>(
    DEFAULT_CUSTOM_PALETTE,
  );
  const [activeTheme, setActiveTheme] = useState<ThemePalette>(
    COLOR_PALETTES[0],
  );

  // Restore saved preset or custom palette from localStorage
  useEffect(() => {
    try {
      const savedCustomRaw = localStorage.getItem(STORAGE_CUSTOM_KEY);
      let parsedCustom = DEFAULT_CUSTOM_PALETTE;
      if (savedCustomRaw) {
        const parsedObj = JSON.parse(savedCustomRaw) as ThemePalette;
        if (parsedObj?.colors) {
          parsedCustom = parsedObj;
          setCustomTheme(parsedObj);
        }
      }

      const savedThemeId = localStorage.getItem(STORAGE_THEME_KEY);
      if (savedThemeId === parsedCustom.id) {
        setActiveTheme(parsedCustom);
      } else if (savedThemeId) {
        const matched = COLOR_PALETTES.find((p) => p.id === savedThemeId);
        if (matched) setActiveTheme(matched);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const handleSelectPreset = (palette: ThemePalette) => {
    setActiveTheme(palette);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, palette.id);
    } catch {
      // Ignore storage errors
    }
  };

  const handleUpdateCustomColor = (key: keyof ThemeColors, value: string) => {
    setCustomTheme((prev) => {
      const nextColors: ThemeColors = { ...prev.colors, [key]: value };
      const nextPalette: ThemePalette = {
        ...prev,
        colors: nextColors,
        preview: [
          nextColors.bgMain,
          nextColors.bgPanel,
          nextColors.primary,
          nextColors.accent,
        ],
      };
      if (activeTheme.id === prev.id) {
        setActiveTheme(nextPalette);
      }
      return nextPalette;
    });
  };

  const handleApplyCustomTheme = () => {
    setActiveTheme(customTheme);
    try {
      localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(customTheme));
      localStorage.setItem(STORAGE_THEME_KEY, customTheme.id);
    } catch {
      // Ignore storage errors
    }
    setIsThemeModalOpen(false);
  };

  const handleResetCustomTheme = () => {
    setCustomTheme(DEFAULT_CUSTOM_PALETTE);
    if (activeTheme.id === DEFAULT_CUSTOM_PALETTE.id) {
      setActiveTheme(DEFAULT_CUSTOM_PALETTE);
    }
    try {
      localStorage.removeItem(STORAGE_CUSTOM_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleVisualize = () => {
    setEditingIndex(null);
    setDraftRecord({});
    setApiStatusMsg("");
    const result = parseAnyArray(rawCode);
    setRecords(result.data);
    setParseError(result.error);
  };

  const handleLoadSample = () => {
    setEditingIndex(null);
    setDraftRecord({});
    setApiStatusMsg("");
    setUploadedFileName("");
    setRawCode(DEFAULT_CODE);
    const result = parseAnyArray(DEFAULT_CODE);
    setRecords(result.data);
    setParseError(result.error);
  };

  const handleClear = () => {
    setEditingIndex(null);
    setDraftRecord({});
    setApiStatusMsg("");
    setUploadedFileName("");
    setRawCode("");
    setRecords([]);
    setParseError(null);
  };

  const handleJsonFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const hasJsonExtension = file.name.toLowerCase().endsWith(".json");
    const hasJsonMime =
      file.type === "application/json" ||
      file.type === "text/json" ||
      file.type === "";

    if (!hasJsonExtension || !hasJsonMime) {
      e.target.value = "";
      setUploadedFileName("");
      setParseError({
        message: `Only .json files are allowed. "${file.name}" is not a valid JSON file.`,
        lineNumber: null,
      });
      return;
    }

    try {
      const content = await file.text();
      const parsedJson: unknown = JSON.parse(content);
      const arrayCandidate = extractArrayFromPayload(parsedJson);

      if (!arrayCandidate) {
        throw new Error(
          "Uploaded JSON file must contain an array or an object holding an array.",
        );
      }

      const normalized = normalizeItemsToRecords(arrayCandidate);
      const baseVarName =
        file.name
          .replace(/\.json$/i, "")
          .replace(/[^a-zA-Z0-9_$]/g, "_")
          .replace(/^([^a-zA-Z_$])/, "_$1") || "jsonRecords";
      const serialized = serializeRecordsToCode(normalized, baseVarName);

      setEditingIndex(null);
      setDraftRecord({});
      setApiStatusMsg("");
      setUploadedFileName(file.name);
      setRawCode(serialized);
      setRecords(normalized);
      setParseError(null);
    } catch (err: unknown) {
      setUploadedFileName("");
      setParseError({
        message:
          err instanceof Error
            ? `Invalid JSON file: ${err.message}`
            : "Failed to parse JSON file.",
        lineNumber: null,
      });
    } finally {
      e.target.value = "";
    }
  };

  const handleFetchApi = async () => {
    const trimmedUrl = apiUrl.trim();
    if (!trimmedUrl) {
      setParseError({
        message: "Please enter a valid API URL first.",
        lineNumber: null,
      });
      setApiStatusMsg("");
      return;
    }

    setIsFetchingApi(true);
    setApiStatusMsg("");
    setParseError(null);
    setEditingIndex(null);
    setDraftRecord({});

    try {
      const response = await fetch(trimmedUrl);
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const payload: unknown = await response.json();
      const extractedArray = extractArrayFromPayload(payload);

      if (!extractedArray) {
        throw new Error(
          "API response did not contain an array (checked root and common wrapper keys).",
        );
      }

      const normalized = normalizeItemsToRecords(extractedArray);
      const formattedCode = serializeRecordsToCode(normalized, "apiRecords");

      setRecords(normalized);
      setRawCode(formattedCode);
      setParseError(null);
      setApiStatusMsg(`Loaded ${normalized.length} records from API`);
    } catch (err: unknown) {
      setApiStatusMsg("");
      setParseError({
        message:
          err instanceof Error
            ? err.message
            : "Failed to fetch or parse API data.",
        lineNumber: null,
      });
    } finally {
      setIsFetchingApi(false);
    }
  };

  const handleCopyCode = async () => {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const handleStartEdit = (idx: number, record: DynamicRecord) => {
    const nextDraft: Record<string, string> = {};
    for (const [k, v] of Object.entries(record)) {
      nextDraft[k] =
        v === null || v === undefined
          ? ""
          : typeof v === "object"
            ? JSON.stringify(v)
            : String(v);
    }
    setEditingIndex(idx);
    setDraftRecord(nextDraft);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setDraftRecord({});
  };

  const handleChangeDraftField = (key: string, val: string) => {
    setDraftRecord((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveEdit = (idx: number) => {
    const currentRecord = records[idx];
    if (!currentRecord) return;

    const updatedItem: DynamicRecord = { ...currentRecord };
    for (const [key, rawVal] of Object.entries(draftRecord)) {
      updatedItem[key] = coerceEditedValue(rawVal, currentRecord[key]);
    }

    const updatedRecords = records.map((item, i) =>
      i === idx ? updatedItem : item,
    );
    const varName = extractVariableName(rawCode);

    setRecords(updatedRecords);
    setRawCode(serializeRecordsToCode(updatedRecords, varName));
    setParseError(null);
    setEditingIndex(null);
    setDraftRecord({});
  };

  const dynamicKeys = useMemo(() => {
    const keySet = new Set<string>();
    for (const item of records) {
      for (const k of Object.keys(item)) {
        keySet.add(k);
      }
    }
    return Array.from(keySet);
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return records.map((item, index) => ({ item, index }));
    return records
      .map((item, index) => ({ item, index }))
      .filter(({ item }) =>
        Object.entries(item).some(
          ([k, v]) =>
            k.toLowerCase().includes(q) ||
            formatCellValue(v).toLowerCase().includes(q),
        ),
      );
  }, [records, searchTerm]);

  const cssVars = {
    "--vz-bg": activeTheme.colors.bgMain,
    "--vz-panel": activeTheme.colors.bgPanel,
    "--vz-input": activeTheme.colors.bgInput,
    "--vz-border": activeTheme.colors.border,
    "--vz-primary": activeTheme.colors.primary,
    "--vz-primary-hover": activeTheme.colors.primaryHover,
    "--vz-accent": activeTheme.colors.accent,
    "--vz-text-main": activeTheme.colors.textMain,
    "--vz-text-muted": activeTheme.colors.textMuted,
    "--vz-code-text": activeTheme.colors.codeText,
  } as CSSProperties;

  return (
    <main
      className="min-h-screen w-full transition-colors duration-200"
      style={{
        ...cssVars,
        backgroundColor: "var(--vz-bg)",
        color: "var(--vz-text-main)",
      }}
    >
      <div className="relative w-full mx-auto px-3 py-5 sm:px-6 sm:py-7 lg:px-8 space-y-6">
        <HeaderBar
          fieldsCount={dynamicKeys.length}
          recordsCount={records.length}
          showingCount={filteredRecords.length}
          activeTheme={activeTheme}
          onOpenThemeModal={() => setIsThemeModalOpen(true)}
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <CodeEditorPanel
            rawCode={rawCode}
            onChangeCode={setRawCode}
            apiUrl={apiUrl}
            onChangeApiUrl={setApiUrl}
            isFetchingApi={isFetchingApi}
            apiStatusMsg={apiStatusMsg}
            onFetchApi={handleFetchApi}
            uploadedFileName={uploadedFileName}
            onJsonFileUpload={handleJsonFileUpload}
            copiedCode={copiedCode}
            onCopyCode={handleCopyCode}
            parseError={parseError}
            onVisualize={handleVisualize}
            onLoadSample={handleLoadSample}
            onClear={handleClear}
          />

          <section className="xl:col-span-7 space-y-4 w-full min-w-0">
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border backdrop-blur-xl p-3.5 shadow-xl"
              style={{
                backgroundColor: "var(--vz-panel)",
                borderColor: "var(--vz-border)",
              }}
            >
              <div className="relative w-full sm:flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search any field or value..."
                  className="w-full rounded-xl border px-4 py-2.5 text-xs sm:text-sm focus:outline-none transition"
                  style={{
                    backgroundColor: "var(--vz-input)",
                    borderColor: "var(--vz-border)",
                    color: "var(--vz-text-main)",
                  }}
                />
              </div>

              <div
                className="grid grid-cols-2 sm:flex items-center gap-1.5 rounded-xl border p-1 shrink-0"
                style={{
                  backgroundColor: "var(--vz-input)",
                  borderColor: "var(--vz-border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer"
                  style={{
                    backgroundColor:
                      viewMode === "table"
                        ? "var(--vz-primary)"
                        : "transparent",
                    color:
                      viewMode === "table" ? "#FFFFFF" : "var(--vz-text-muted)",
                  }}
                >
                  Table View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("card")}
                  className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer"
                  style={{
                    backgroundColor:
                      viewMode === "card" ? "var(--vz-primary)" : "transparent",
                    color:
                      viewMode === "card" ? "#FFFFFF" : "var(--vz-text-muted)",
                  }}
                >
                  Card View
                </button>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div
                className="rounded-2xl border-2 border-dashed p-10 text-center space-y-1.5"
                style={{
                  backgroundColor: "var(--vz-panel)",
                  borderColor: "var(--vz-border)",
                }}
              >
                <p className="text-sm font-medium">No records found</p>
                <p
                  className="text-xs"
                  style={{ color: "var(--vz-text-muted)" }}
                >
                  Paste array code, upload a .json file, or fetch from an API
                  endpoint on the left.
                </p>
              </div>
            ) : viewMode === "table" ? (
              <DataTableView
                filteredRecords={filteredRecords}
                dynamicKeys={dynamicKeys}
                editingIndex={editingIndex}
                draftRecord={draftRecord}
                onChangeDraftField={handleChangeDraftField}
                onStartEdit={handleStartEdit}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
              />
            ) : (
              <DataCardGrid
                filteredRecords={filteredRecords}
                searchTerm={searchTerm}
                editingIndex={editingIndex}
                draftRecord={draftRecord}
                onChangeDraftField={handleChangeDraftField}
                onStartEdit={handleStartEdit}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
              />
            )}
          </section>
        </div>
      </div>

      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        activeTheme={activeTheme}
        customTheme={customTheme}
        onSelectPreset={handleSelectPreset}
        onUpdateCustomColor={handleUpdateCustomColor}
        onApplyCustomTheme={handleApplyCustomTheme}
        onResetCustomTheme={handleResetCustomTheme}
      />
    </main>
  );
}
