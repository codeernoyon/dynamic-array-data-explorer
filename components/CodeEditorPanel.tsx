"use client";

import { ChangeEvent, useMemo, useRef } from "react";
import { ParseErrorDetail } from "../utils/visualizerTypes";

interface CodeEditorPanelProps {
  rawCode: string;
  onChangeCode: (val: string) => void;
  apiUrl: string;
  onChangeApiUrl: (val: string) => void;
  isFetchingApi: boolean;
  apiStatusMsg: string;
  onFetchApi: () => void;
  uploadedFileName: string;
  onJsonFileUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  copiedCode: boolean;
  onCopyCode: () => void;
  parseError: ParseErrorDetail | null;
  onVisualize: () => void;
  onLoadSample: () => void;
  onClear: () => void;
}

export default function CodeEditorPanel({
  rawCode,
  onChangeCode,
  apiUrl,
  onChangeApiUrl,
  isFetchingApi,
  apiStatusMsg,
  onFetchApi,
  uploadedFileName,
  onJsonFileUpload,
  copiedCode,
  onCopyCode,
  parseError,
  onVisualize,
  onLoadSample,
  onClear,
}: CodeEditorPanelProps) {
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const codeLines = useMemo(() => rawCode.split("\n"), [rawCode]);

  const handleScrollSync = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const errorContextLines = useMemo(() => {
    if (!parseError || !parseError.lineNumber) return [];
    const target = parseError.lineNumber;
    const start = Math.max(1, target - 2);
    const end = Math.min(codeLines.length, target + 2);
    const rows: { lineNo: number; content: string; isError: boolean }[] = [];
    for (let ln = start; ln <= end; ln++) {
      rows.push({
        lineNo: ln,
        content: codeLines[ln - 1] ?? "",
        isError: ln === target,
      });
    }
    return rows;
  }, [parseError, codeLines]);

  return (
    <section
      className="xl:col-span-5 xl:sticky xl:top-6 rounded-2xl border backdrop-blur-xl p-4 sm:p-5 space-y-3.5 shadow-xl"
      style={{
        backgroundColor: "var(--vz-panel)",
        borderColor: "var(--vz-border)",
      }}
    >
      {/* API Endpoint Input */}
      <div
        className="rounded-xl border p-3 space-y-2"
        style={{
          backgroundColor: "var(--vz-input)",
          borderColor: "var(--vz-border)",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="api-url-input"
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--vz-accent)" }}
          >
            API Endpoint Input
          </label>
          {apiStatusMsg && (
            <span
              className="font-mono text-[11px]"
              style={{ color: "var(--vz-code-text)" }}
            >
              {apiStatusMsg}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="api-url-input"
            type="url"
            value={apiUrl}
            onChange={(e) => onChangeApiUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onFetchApi();
              }
            }}
            placeholder="https://api.example.com/readings"
            className="flex-1 rounded-lg border px-3 py-2 font-mono text-xs focus:outline-none transition"
            style={{
              backgroundColor: "var(--vz-panel)",
              borderColor: "var(--vz-border)",
              color: "var(--vz-text-main)",
            }}
          />
          <button
            type="button"
            onClick={onFetchApi}
            disabled={isFetchingApi}
            className="rounded-lg px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 transition cursor-pointer shrink-0 hover:opacity-90"
            style={{ backgroundColor: "var(--vz-primary)" }}
          >
            {isFetchingApi ? "Fetching..." : "Fetch API"}
          </button>
        </div>
      </div>

      {/* JSON File Upload */}
      <div
        className="rounded-xl border p-3 flex items-center justify-between gap-3"
        style={{
          backgroundColor: "var(--vz-input)",
          borderColor: "var(--vz-border)",
        }}
      >
        <div className="min-w-0">
          <div
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--vz-accent)" }}
          >
            JSON File Import (.json only)
          </div>
          <p
            className="text-[11px] truncate mt-0.5"
            style={{ color: "var(--vz-text-muted)" }}
          >
            {uploadedFileName
              ? `Loaded file: ${uploadedFileName}`
              : "Select a .json file only; other formats are blocked"}
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={onJsonFileUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer shrink-0 hover:opacity-85"
          style={{
            backgroundColor: "var(--vz-panel)",
            borderColor: "var(--vz-border)",
            color: "var(--vz-text-main)",
          }}
        >
          Choose .json
        </button>
      </div>

      {/* Source Array Editor Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-semibold">
            Source Array Input
          </h2>
          <p className="text-xs" style={{ color: "var(--vz-text-muted)" }}>
            Paste any JS/JSON array (const ... = [...] or [...])
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyCode}
            className="rounded-lg border px-3 py-1 font-mono text-xs font-medium transition cursor-pointer hover:opacity-85"
            style={{
              backgroundColor: "var(--vz-input)",
              borderColor: "var(--vz-border)",
              color: "var(--vz-accent)",
            }}
          >
            {copiedCode ? "Copied!" : "Copy Code"}
          </button>
          <span
            className="rounded-lg border px-2.5 py-1 font-mono text-[11px]"
            style={{
              backgroundColor: "var(--vz-input)",
              borderColor: "var(--vz-border)",
              color: "var(--vz-text-muted)",
            }}
          >
            Lines: {codeLines.length}
          </span>
        </div>
      </div>

      {/* Code Editor with Line Numbers */}
      <div
        className="flex h-60 sm:h-68 xl:h-[20rem] rounded-xl border overflow-hidden transition"
        style={{
          backgroundColor: "var(--vz-input)",
          borderColor: "var(--vz-border)",
        }}
      >
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none overflow-hidden py-3.5 px-2.5 sm:px-3.5 text-right font-mono text-xs leading-6 border-r shrink-0"
          style={{
            backgroundColor: "var(--vz-panel)",
            borderColor: "var(--vz-border)",
            color: "var(--vz-text-muted)",
          }}
        >
          {codeLines.map((_, idx) => {
            const lineNum = idx + 1;
            const isErrLine = parseError?.lineNumber === lineNum;
            return (
              <div
                key={lineNum}
                className={
                  isErrLine
                    ? "text-rose-300 font-bold bg-rose-500/25 -mx-2.5 sm:-mx-3.5 px-2.5 sm:px-3.5"
                    : ""
                }
              >
                {lineNum}
              </div>
            );
          })}
        </div>

        <textarea
          ref={textareaRef}
          id="code-input"
          value={rawCode}
          onChange={(e) => onChangeCode(e.target.value)}
          onScroll={handleScrollSync}
          spellCheck={false}
          placeholder="// Any array structure supported&#10;const items = [ { id: 1, title: 'Sample' } ];"
          className="h-full w-full overflow-auto bg-transparent p-3.5 font-mono text-xs sm:text-sm leading-6 focus:outline-none resize-none whitespace-pre"
          style={{ color: "var(--vz-code-text)" }}
        />
      </div>

      {/* Error Inspector */}
      {parseError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-rose-200">
              {parseError.message}
            </span>
            {parseError.lineNumber && (
              <span className="inline-flex items-center rounded-full border border-rose-400/35 bg-rose-500/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-200">
                Line {parseError.lineNumber}
              </span>
            )}
          </div>

          {errorContextLines.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-rose-500/25 bg-black/40 font-mono text-xs">
              {errorContextLines.map((row) => (
                <div
                  key={row.lineNo}
                  className={`flex items-start px-2.5 py-1 ${
                    row.isError
                      ? "bg-rose-500/25 text-white font-semibold"
                      : "text-slate-300"
                  }`}
                >
                  <span className="w-10 shrink-0 select-none text-right pr-3 opacity-60">
                    {row.lineNo}
                  </span>
                  <span className="w-4 shrink-0 select-none text-rose-400">
                    {row.isError ? "→" : ""}
                  </span>
                  <pre className="whitespace-pre overflow-x-auto">
                    {row.content || " "}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={onVisualize}
          className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-lg transition cursor-pointer hover:opacity-90"
          style={{ backgroundColor: "var(--vz-primary)" }}
        >
          Visualize
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer hover:opacity-85"
          style={{
            backgroundColor: "var(--vz-input)",
            borderColor: "var(--vz-border)",
            color: "var(--vz-text-main)",
          }}
        >
          Sample
        </button>
        <button
          type="button"
          onClick={onClear}
          className="px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer hover:opacity-85"
          style={{
            backgroundColor: "transparent",
            borderColor: "var(--vz-border)",
            color: "var(--vz-text-muted)",
          }}
        >
          Clear
        </button>
      </div>
    </section>
  );
}
