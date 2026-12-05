"use client";

import { ChangeEvent, useMemo, useRef, useState } from "react";

type DynamicRecord = Record<string, unknown>;

interface ParseErrorDetail {
  message: string;
  lineNumber: number | null;
}

type TokenType =
  | "LBRACKET"
  | "RBRACKET"
  | "LBRACE"
  | "RBRACE"
  | "COLON"
  | "COMMA"
  | "STRING"
  | "NUMBER"
  | "BOOLEAN"
  | "NULL"
  | "IDENTIFIER";

interface Token {
  type: TokenType;
  value: string;
  line: number;
}

const DEFAULT_CODE = `// Route-6 consumer reading list with phase from 402_2.docx (3 records)
const route6Readings402_2 = [
  {
    docId: "402-3110",
    fatherName: "আদি কাদের",
    id: "402-3110",
    lastReading: 0,
    lastReadingDate: "11/26",
    meterNo: "00126044",
    name: "মোঃ রুহুল আমিন",
    phase: "1",
    root: "6",
    village: "বড়কোলা =(মিটার আছে ধুমচি মালোপাড়া)",
  },
  {
    docId: "402-2851",
    fatherName: "মোঃ ইয়াসিন",
    id: "402-2851",
    lastReading: 0,
    lastReadingDate: "11/26",
    meterNo: "250236026",
    name: "মোঃ দকী প্রাং",
    phase: "1",
    root: "6",
    village: "বড়কোলা ধুমচি মাঠ",
  },
  {
    docId: "402-2860",
    fatherName: "এস এম আঃ আজিজ",
    id: "402-2860",
    lastReading: 0,
    lastReadingDate: "11/26",
    meterNo: "00222334",
    name: "মোঃ আমিনুল ইসলাম",
    phase: "1",
    root: "6",
    village: "বড়কোলামালোপাড়া",
  },
];`;

// Format primitive or nested values safely for UI display
function formatCellValue(val: unknown): string {
  if (val === null || val === undefined) return "-";
  if (typeof val === "object") {
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

// Detect whether a record has heavy fields or nested objects/long text
function isHeavyRecord(item: DynamicRecord): boolean {
  const entries = Object.entries(item);
  if (entries.length > 8) return true;

  return entries.some(([key, val]) => {
    if (val !== null && typeof val === "object") return true;
    const strVal = formatCellValue(val);
    return key.toLowerCase() === "description" || strVal.length > 75;
  });
}

// Convert edited string input back into number, boolean, null, or string
function coerceEditedValue(rawVal: string, originalVal: unknown): unknown {
  const trimmed = rawVal.trim();

  if (typeof originalVal === "number") {
    if (trimmed !== "" && !Number.isNaN(Number(trimmed))) {
      return Number(trimmed);
    }
    return rawVal;
  }

  if (typeof originalVal === "boolean") {
    if (trimmed.toLowerCase() === "true") return true;
    if (trimmed.toLowerCase() === "false") return false;
  }

  if (originalVal === null && trimmed.toLowerCase() === "null") {
    return null;
  }

  if (typeof originalVal === "object" && originalVal !== null) {
    try {
      return JSON.parse(rawVal);
    } catch {
      return rawVal;
    }
  }

  return rawVal;
}

// Extract variable name if present, otherwise fallback to a clean identifier
function extractVariableName(rawInput: string): string {
  const match = rawInput.match(
    /^\s*(?:export\s+)?(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?::\s*[^=]+)?=\s*/m,
  );
  return match?.[1] ?? "visualizedRecords";
}

// Serialize updated records back to a JS array assignment string
function serializeRecordsToCode(
  records: DynamicRecord[],
  varName: string,
): string {
  return `const ${varName} = ${JSON.stringify(records, null, 2)};`;
}

// Normalize arbitrary array elements into dynamic records
function normalizeItemsToRecords(parsed: unknown[]): DynamicRecord[] {
  return parsed.map((entry, idx) => {
    if (entry !== null && typeof entry === "object" && !Array.isArray(entry)) {
      return entry as DynamicRecord;
    }
    return { index: idx + 1, value: entry };
  });
}

// Extract an array from direct array or common API/JSON wrapper objects
function extractArrayFromPayload(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload !== null && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const priorityKeys = [
      "data",
      "items",
      "results",
      "records",
      "rows",
      "consumers",
      "readings",
    ];

    for (const k of priorityKeys) {
      if (Array.isArray(obj[k])) {
        return obj[k] as unknown[];
      }
    }

    for (const val of Object.values(obj)) {
      if (Array.isArray(val)) {
        return val;
      }
      if (val !== null && typeof val === "object") {
        const nested = extractArrayFromPayload(val);
        if (nested) return nested;
      }
    }
  }

  return null;
}

// Tokenize input while skipping // and /* */ comments and tracking exact line numbers
function tokenizeArrayCode(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    // Track line breaks and skip whitespace
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch === " " || ch === "\t" || ch === "\r") {
      i++;
      continue;
    }

    // Skip single-line // comments
    if (ch === "/" && next === "/") {
      i += 2;
      while (i < source.length && source[i] !== "\n") {
        i++;
      }
      continue;
    }

    // Skip multi-line /* */ comments while preserving line count
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < source.length) {
        if (source[i] === "\n") {
          line++;
        }
        if (source[i] === "*" && source[i + 1] === "/") {
          i += 2;
          break;
        }
        i++;
      }
      continue;
    }

    if (ch === ";") {
      i++;
      continue;
    }

    if (ch === "[") {
      tokens.push({ type: "LBRACKET", value: "[", line });
      i++;
      continue;
    }
    if (ch === "]") {
      tokens.push({ type: "RBRACKET", value: "]", line });
      i++;
      continue;
    }
    if (ch === "{") {
      tokens.push({ type: "LBRACE", value: "{", line });
      i++;
      continue;
    }
    if (ch === "}") {
      tokens.push({ type: "RBRACE", value: "}", line });
      i++;
      continue;
    }
    if (ch === ":") {
      tokens.push({ type: "COLON", value: ":", line });
      i++;
      continue;
    }
    if (ch === ",") {
      tokens.push({ type: "COMMA", value: ",", line });
      i++;
      continue;
    }

    // Parse single, double, or backtick strings with escape handling
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      const startLine = line;
      i++;
      let strVal = "";
      let closed = false;

      while (i < source.length) {
        const c = source[i];
        if (c === "\n") {
          line++;
        }
        if (c === "\\") {
          const escNext = source[i + 1];
          if (escNext === "n") strVal += "\n";
          else if (escNext === "r") strVal += "\r";
          else if (escNext === "t") strVal += "\t";
          else if (escNext !== undefined) strVal += escNext;
          i += 2;
          continue;
        }
        if (c === quote) {
          closed = true;
          i++;
          break;
        }
        strVal += c;
        i++;
      }

      if (!closed) {
        throw {
          message: `Unterminated string literal (${quote})`,
          lineNumber: startLine,
        };
      }

      tokens.push({ type: "STRING", value: strVal, line: startLine });
      continue;
    }

    // Parse numbers including negative numbers
    if (/[0-9-]/.test(ch) && (ch !== "-" || (next && /[0-9]/.test(next)))) {
      const startLine = line;
      let numStr = ch;
      i++;
      while (i < source.length && /[0-9._eE+-]/.test(source[i])) {
        numStr += source[i];
        i++;
      }
      tokens.push({ type: "NUMBER", value: numStr, line: startLine });
      continue;
    }

    // Parse identifiers, booleans, null, or '=' in declaration
    if (/[a-zA-Z_$]/.test(ch)) {
      const startLine = line;
      let ident = ch;
      i++;
      while (i < source.length && /[a-zA-Z0-9_$-]/.test(source[i])) {
        ident += source[i];
        i++;
      }

      if (ident === "true" || ident === "false") {
        tokens.push({ type: "BOOLEAN", value: ident, line: startLine });
      } else if (ident === "null") {
        tokens.push({ type: "NULL", value: ident, line: startLine });
      } else {
        tokens.push({ type: "IDENTIFIER", value: ident, line: startLine });
      }
      continue;
    }

    if (ch === "=") {
      tokens.push({ type: "IDENTIFIER", value: "=", line });
      i++;
      continue;
    }

    throw {
      message: `Unexpected character '${ch}'`,
      lineNumber: line,
    };
  }

  return tokens;
}

// Parse tokenized array expression with accurate error line reporting
function parseTokensToArray(tokens: Token[]): unknown[] {
  let pos = 0;

  while (pos < tokens.length && tokens[pos].type !== "LBRACKET") {
    pos++;
  }

  if (pos >= tokens.length || tokens[pos].type !== "LBRACKET") {
    throw {
      message: "No valid [...] array found in the pasted code.",
      lineNumber: tokens[0]?.line ?? 1,
    };
  }

  function parseValue(): unknown {
    const tok = tokens[pos];
    if (!tok) {
      throw {
        message: "Unexpected end of array data",
        lineNumber: tokens[tokens.length - 1]?.line ?? 1,
      };
    }

    if (tok.type === "LBRACKET") return parseArray();
    if (tok.type === "LBRACE") return parseObject();
    if (tok.type === "STRING") {
      pos++;
      return tok.value;
    }
    if (tok.type === "NUMBER") {
      pos++;
      const parsedNum = Number(tok.value.replace(/_/g, ""));
      return Number.isNaN(parsedNum) ? tok.value : parsedNum;
    }
    if (tok.type === "BOOLEAN") {
      pos++;
      return tok.value === "true";
    }
    if (tok.type === "NULL") {
      pos++;
      return null;
    }
    if (tok.type === "IDENTIFIER") {
      pos++;
      return tok.value;
    }

    throw {
      message: `Unexpected token '${tok.value}'`,
      lineNumber: tok.line,
    };
  }

  function parseObject(): Record<string, unknown> {
    const openTok = tokens[pos];
    pos++;
    const obj: Record<string, unknown> = {};

    while (pos < tokens.length) {
      if (tokens[pos].type === "RBRACE") {
        pos++;
        return obj;
      }

      const keyTok = tokens[pos];
      if (
        !keyTok ||
        (keyTok.type !== "IDENTIFIER" && keyTok.type !== "STRING")
      ) {
        throw {
          message: `Expected object key but found '${keyTok?.value ?? "EOF"}'`,
          lineNumber: keyTok?.line ?? openTok.line,
        };
      }
      const key = keyTok.value;
      pos++;

      const colonTok = tokens[pos];
      if (!colonTok || colonTok.type !== "COLON") {
        throw {
          message: `Expected ':' after key '${key}'`,
          lineNumber: colonTok?.line ?? keyTok.line,
        };
      }
      pos++;

      obj[key] = parseValue();

      if (pos < tokens.length && tokens[pos].type === "COMMA") {
        pos++;
      } else if (pos < tokens.length && tokens[pos].type !== "RBRACE") {
        throw {
          message: `Expected ',' or '}' after property '${key}'`,
          lineNumber: tokens[pos].line,
        };
      }
    }

    throw {
      message: "Unclosed object '{'",
      lineNumber: openTok.line,
    };
  }

  function parseArray(): unknown[] {
    const openTok = tokens[pos];
    pos++;
    const arr: unknown[] = [];

    while (pos < tokens.length) {
      if (tokens[pos].type === "RBRACKET") {
        pos++;
        return arr;
      }

      arr.push(parseValue());

      if (pos < tokens.length && tokens[pos].type === "COMMA") {
        pos++;
      } else if (pos < tokens.length && tokens[pos].type !== "RBRACKET") {
        throw {
          message: "Expected ',' or ']' in array",
          lineNumber: tokens[pos].line,
        };
      }
    }

    throw {
      message: "Unclosed array '['",
      lineNumber: openTok.line,
    };
  }

  return parseArray();
}

// Normalize any array items (objects or primitives) into dynamic records
function parseAnyArray(rawInput: string): {
  data: DynamicRecord[];
  error: ParseErrorDetail | null;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      data: [],
      error: {
        message: "Input box is empty. Paste a JS/JSON array to visualize.",
        lineNumber: 1,
      },
    };
  }

  try {
    const tokens = tokenizeArrayCode(rawInput);
    const parsed = parseTokensToArray(tokens);

    if (!Array.isArray(parsed)) {
      return {
        data: [],
        error: {
          message: "Parsed data is not an array.",
          lineNumber: 1,
        },
      };
    }

    return { data: normalizeItemsToRecords(parsed), error: null };
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "message" in err &&
      "lineNumber" in err
    ) {
      const structured = err as ParseErrorDetail;
      return {
        data: [],
        error: {
          message: String(structured.message),
          lineNumber: structured.lineNumber,
        },
      };
    }

    return {
      data: [],
      error: {
        message:
          err instanceof Error
            ? err.message
            : "Syntax or parsing error occurred.",
        lineNumber: 1,
      },
    };
  }
}

export default function CodeToVisualizerPage() {
  const [rawCode, setRawCode] = useState<string>(DEFAULT_CODE);
  const initialResult = useMemo(() => parseAnyArray(DEFAULT_CODE), []);
  const [records, setRecords] = useState<DynamicRecord[]>(initialResult.data);
  const [parseError, setParseError] = useState<ParseErrorDetail | null>(
    initialResult.error,
  );
  const [viewMode, setViewMode] = useState<"table" | "card">("table");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // API endpoint input and fetch status state
  const [apiUrl, setApiUrl] = useState<string>("");
  const [isFetchingApi, setIsFetchingApi] = useState<boolean>(false);
  const [apiStatusMsg, setApiStatusMsg] = useState<string>("");

  // JSON-only file upload state
  const [uploadedFileName, setUploadedFileName] = useState<string>("");

  // Track which record index is currently being edited and its draft values
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftRecord, setDraftRecord] = useState<Record<string, string>>({});

  const gutterRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const codeLines = useMemo(() => rawCode.split("\n"), [rawCode]);

  // Sync line numbers vertical scroll with textarea scroll
  const handleScrollSync = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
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

  // Accept only .json files and reject any other file extension or MIME type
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

  // Fetch JSON from API endpoint, extract array records, and sync editor code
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

  // Copy current array code from the editor to clipboard
  const handleCopyCode = async () => {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      textareaRef.current?.select();
      document.execCommand("copy");
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  // Start editing a specific record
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

  // Cancel active edit mode
  const handleCancelEdit = () => {
    setEditingIndex(null);
    setDraftRecord({});
  };

  // Save edited record and sync serialized code in the left editor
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

  // Extract unique keys dynamically across all parsed records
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

  // Switch grid to 1-column when dataset or records contain heavy/nested data
  const hasHeavyDataset = useMemo(
    () => filteredRecords.some(({ item }) => isHeavyRecord(item)),
    [filteredRecords],
  );

  // Build nearby line window for error inspection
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
    <main className="min-h-screen w-full bg-[#060913] text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Subtle top ambient glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-indigo-500/10 via-cyan-500/5 to-transparent" />

      <div className="relative w-full max-w-[1640px] mx-auto px-3 py-5 sm:px-6 sm:py-7 lg:px-8 space-y-6">
        {/* Modern Header & KPI Strip */}
        <header className="rounded-2xl border border-white/15 bg-slate-900/80 backdrop-blur-xl p-4 sm:p-6 shadow-2xl shadow-black/30">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium text-indigo-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Dynamic Array Visualizer Studio
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white">
                Array Code to Table & Card Visualizer
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Paste code, upload a .json file, or fetch from an API
                endpoint—view in Table or Card mode, edit inline, and copy
                updated code.
              </p>
            </div>

            {/* Compact Metric Pills */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
              <div className="rounded-xl border border-white/15 bg-slate-950/90 px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Fields
                </div>
                <div className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-white">
                  {dynamicKeys.length}
                </div>
              </div>
              <div className="rounded-xl border border-white/15 bg-slate-950/90 px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Records
                </div>
                <div className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-cyan-300">
                  {records.length}
                </div>
              </div>
              <div className="rounded-xl border border-white/15 bg-slate-950/90 px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Showing
                </div>
                <div className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-emerald-300">
                  {filteredRecords.length}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Sticky Full-Height API + JSON File + Code Input Section */}
          <section className="xl:col-span-5 xl:sticky xl:top-6 rounded-2xl border border-white/15 bg-slate-900/85 backdrop-blur-xl p-4 sm:p-5 space-y-3.5 shadow-xl shadow-black/30">
            {/* API Endpoint Input Box */}
            <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="api-url-input"
                  className="text-xs font-semibold uppercase tracking-wider text-cyan-300"
                >
                  API Endpoint Input
                </label>
                {apiStatusMsg && (
                  <span className="font-mono text-[11px] text-emerald-300">
                    {apiStatusMsg}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="api-url-input"
                  type="url"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleFetchApi();
                    }
                  }}
                  placeholder="https://api.example.com/readings"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition"
                />
                <button
                  type="button"
                  onClick={handleFetchApi}
                  disabled={isFetchingApi}
                  className="rounded-lg border border-cyan-400/40 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer shrink-0"
                >
                  {isFetchingApi ? "Fetching..." : "Fetch API"}
                </button>
              </div>
            </div>

            {/* JSON File Only Upload Box */}
            <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  JSON File Import (.json only)
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {uploadedFileName
                    ? `Loaded file: ${uploadedFileName}`
                    : "Select a .json file only; other formats are blocked"}
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleJsonFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-indigo-400/35 bg-indigo-500/15 hover:bg-indigo-500/25 px-3 py-1.5 text-xs font-medium text-indigo-200 transition cursor-pointer shrink-0"
              >
                Choose .json
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-white">
                  Source Array Input
                </h2>
                <p className="text-xs text-slate-400">
                  Paste any JS/JSON array (const ... = [...] or [...])
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 hover:bg-cyan-500/25 px-3 py-1 font-mono text-xs font-medium text-cyan-200 transition cursor-pointer"
                >
                  {copiedCode ? "Copied!" : "Copy Code"}
                </button>
                <span className="rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                  Lines: {codeLines.length}
                </span>
              </div>
            </div>

            {/* Editor Frame with Synchronized Line Gutter */}
            <div className="flex h-60 sm:h-68 xl:h-[20rem] rounded-xl border border-white/15 bg-[#040711] overflow-hidden ring-1 ring-inset ring-white/5 focus-within:border-indigo-400/70 focus-within:ring-indigo-500/20 transition">
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="select-none overflow-hidden py-3.5 px-2.5 sm:px-3.5 text-right font-mono text-xs leading-6 text-slate-500 bg-slate-950/95 border-r border-white/15 shrink-0"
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
                onChange={(e) => setRawCode(e.target.value)}
                onScroll={handleScrollSync}
                spellCheck={false}
                placeholder="// Any array structure supported&#10;const items = [ { id: 1, title: 'Sample' } ];"
                className="h-full w-full overflow-auto bg-transparent p-3.5 font-mono text-xs sm:text-sm leading-6 text-emerald-300 placeholder:text-slate-600 focus:outline-none resize-none whitespace-pre"
              />
            </div>

            {/* Line-Numbered Error Inspector */}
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
                  <div className="overflow-x-auto rounded-lg border border-rose-500/25 bg-[#050814] font-mono text-xs">
                    {errorContextLines.map((row) => (
                      <div
                        key={row.lineNo}
                        className={`flex items-start px-2.5 py-1 ${
                          row.isError
                            ? "bg-rose-500/25 text-white font-semibold"
                            : "text-slate-400"
                        }`}
                      >
                        <span className="w-10 shrink-0 select-none text-right pr-3 text-slate-500">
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
                onClick={handleVisualize}
                className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition cursor-pointer"
              >
                Visualize
              </button>
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-slate-800/90 hover:bg-slate-700/90 text-xs sm:text-sm font-medium text-slate-100 transition cursor-pointer"
              >
                Sample
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-slate-800/60 hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition cursor-pointer"
              >
                Clear
              </button>
            </div>
          </section>

          {/* Right Panel: Scrollable Search, Switcher & Dynamic Visualization */}
          <section className="xl:col-span-7 space-y-4 w-full min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/15 bg-slate-900/80 backdrop-blur-xl p-3.5 shadow-xl shadow-black/20">
              <div className="relative w-full sm:flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search any field or value..."
                  className="w-full rounded-xl border border-white/15 bg-slate-950/90 px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-400/70 transition"
                />
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/90 p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    viewMode === "table"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Table View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("card")}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    viewMode === "card"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Card View
                </button>
              </div>
            </div>

            {/* Dynamic Output Container */}
            {filteredRecords.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-white/15 bg-slate-900/60 p-10 text-center space-y-1.5">
                <p className="text-sm font-medium text-slate-200">
                  No records found
                </p>
                <p className="text-xs text-slate-400">
                  Paste array code, upload a .json file, or fetch from an API
                  endpoint on the left.
                </p>
              </div>
            ) : viewMode === "table" ? (
              <div className="w-full overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-b from-slate-900/95 to-[#080d1a] shadow-2xl shadow-black/35">
                {/* Modern Table Top Strip */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-950/80 px-4 py-2.5 text-xs">
                  <div className="flex items-center gap-2 font-mono text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" />
                    <span>Dynamic Data Grid</span>
                  </div>
                  <span className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                    {filteredRecords.length} rows × {dynamicKeys.length} cols
                  </span>
                </div>

                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-950/95 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        <th className="py-3.5 px-4 border-r border-slate-800/70 text-slate-500">
                          #
                        </th>
                        {dynamicKeys.map((key) => (
                          <th
                            key={key}
                            className="py-3.5 px-4 whitespace-nowrap border-r border-slate-800/50 text-slate-200"
                          >
                            {key}
                          </th>
                        ))}
                        <th className="py-3.5 px-4 whitespace-nowrap text-right text-slate-200">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/75">
                      {filteredRecords.map(({ item, index }) => {
                        const isEditing = editingIndex === index;
                        return (
                          <tr
                            key={index}
                            className={`transition ${
                              isEditing
                                ? "bg-cyan-500/10"
                                : "odd:bg-slate-900/50 even:bg-slate-950/45 hover:bg-indigo-500/10"
                            }`}
                          >
                            <td className="py-3 px-4 font-mono text-xs text-slate-400 whitespace-nowrap border-r border-slate-800/60">
                              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-slate-800 bg-slate-950 px-1.5 text-[11px] text-slate-300">
                                {index + 1}
                              </span>
                            </td>
                            {dynamicKeys.map((key, kIdx) => {
                              if (isEditing) {
                                return (
                                  <td
                                    key={`${index}-${key}`}
                                    className="py-2 px-3 whitespace-nowrap border-r border-slate-800/50"
                                  >
                                    <input
                                      type="text"
                                      value={draftRecord[key] ?? ""}
                                      onChange={(e) =>
                                        setDraftRecord((prev) => ({
                                          ...prev,
                                          [key]: e.target.value,
                                        }))
                                      }
                                      className="w-36 rounded-lg border border-cyan-400/60 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white focus:outline-none"
                                    />
                                  </td>
                                );
                              }

                              const displayVal = formatCellValue(item[key]);
                              return (
                                <td
                                  key={`${index}-${key}`}
                                  className={`py-3 px-4 whitespace-nowrap border-r border-slate-800/40 ${
                                    kIdx === 0
                                      ? "font-mono text-xs text-indigo-300"
                                      : kIdx === 1
                                        ? "font-semibold text-white"
                                        : "text-slate-200"
                                  }`}
                                >
                                  {kIdx === 0 ? (
                                    <span className="inline-block rounded-md border border-indigo-400/25 bg-indigo-500/10 px-2 py-0.5">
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
                                    onClick={() => handleSaveEdit(index)}
                                    className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1 text-xs font-medium text-white shadow-sm transition cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 transition cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(index, item)}
                                  className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1 text-xs font-medium text-cyan-200 transition cursor-pointer"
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
            ) : (
              <div
                className={`grid grid-cols-1 gap-4 ${
                  hasHeavyDataset ? "" : "md:grid-cols-2 2xl:grid-cols-3"
                }`}
              >
                {filteredRecords.map(({ item, index }) => {
                  const entries = Object.entries(item);
                  const primaryEntry = entries[0];
                  const secondaryEntry = entries[1];
                  const restEntries = entries.slice(2);
                  const isEditing = editingIndex === index;
                  const heavyCard = isHeavyRecord(item);

                  return (
                    <article
                      key={index}
                      className="group relative overflow-hidden rounded-2xl border border-cyan-400/30 ring-1 ring-inset ring-white/10 hover:border-cyan-400/75 bg-gradient-to-b from-slate-900/95 to-[#090e1c] flex flex-col justify-between shadow-xl shadow-black/35 transition"
                    >
                      {/* Top gradient accent bar */}
                      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 opacity-90 group-hover:opacity-100 transition" />

                      <div className="p-4 sm:p-5 space-y-3.5">
                        {/* Card Top Meta Row */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 font-mono text-xs font-medium text-indigo-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                            {primaryEntry
                              ? `${primaryEntry[0]}: ${formatCellValue(primaryEntry[1])}`
                              : `item #${index + 1}`}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-lg border border-slate-700 bg-slate-950/90 px-2 py-0.5 font-mono text-xs text-slate-300">
                              #{index + 1}
                            </span>
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(index, item)}
                                className="rounded-lg border border-indigo-400/30 bg-indigo-500/15 hover:bg-indigo-500/25 px-2.5 py-0.5 text-xs font-medium text-indigo-200 transition cursor-pointer"
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        </div>

                        {isEditing ? (
                          <div
                            className={`grid grid-cols-1 gap-2.5 rounded-xl border border-cyan-400/30 bg-slate-950/85 p-3 ${
                              heavyCard ? "sm:grid-cols-2 lg:grid-cols-3" : ""
                            }`}
                          >
                            {entries.map(([key]) => (
                              <div key={key} className="space-y-1">
                                <label className="block font-mono text-xs text-cyan-300">
                                  {key}
                                </label>
                                <input
                                  type="text"
                                  value={draftRecord[key] ?? ""}
                                  onChange={(e) =>
                                    setDraftRecord((prev) => ({
                                      ...prev,
                                      [key]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
                                />
                              </div>
                            ))}

                            <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-end gap-2 pt-2">
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(index)}
                                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white transition cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {/* Primary Title Block */}
                            {secondaryEntry && (
                              <div className="rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2.5">
                                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300/85">
                                  {secondaryEntry[0]}
                                </div>
                                <h2 className="mt-0.5 text-base sm:text-lg font-bold text-white leading-snug break-words">
                                  {formatCellValue(secondaryEntry[1])}
                                </h2>
                              </div>
                            )}

                            {/* Field Layout: Clean List for Normal Cards, Multi-Column + Scrollable Box for Heavy Data */}
                            {restEntries.length > 0 && (
                              <div
                                className={
                                  heavyCard
                                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
                                    : "divide-y divide-slate-800/80 rounded-xl border border-slate-700/80 bg-slate-950/75 overflow-hidden"
                                }
                              >
                                {restEntries.map(([key, val]) => {
                                  const isComplex =
                                    typeof val === "object" && val !== null;
                                  const textVal = formatCellValue(val);
                                  const isLongText =
                                    key.toLowerCase() === "description" ||
                                    textVal.length > 75;

                                  if (!heavyCard) {
                                    return (
                                      <div
                                        key={key}
                                        className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 px-3.5 py-2 hover:bg-white/[0.02] transition"
                                      >
                                        <span className="font-mono text-xs text-slate-400 shrink-0">
                                          {key}
                                        </span>
                                        <span className="text-xs sm:text-sm font-medium text-slate-100 sm:text-right break-words">
                                          {textVal}
                                        </span>
                                      </div>
                                    );
                                  }

                                  return (
                                    <div
                                      key={key}
                                      className={`rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 ${
                                        isComplex || isLongText
                                          ? "sm:col-span-2 lg:col-span-3"
                                          : ""
                                      }`}
                                    >
                                      <span className="font-mono text-xs text-slate-400 block mb-1">
                                        {key}
                                      </span>
                                      {isComplex ? (
                                        <pre className="max-h-32 overflow-y-auto rounded-lg border border-slate-800/90 bg-[#050814] p-2.5 font-mono text-xs text-cyan-200 whitespace-pre-wrap break-words leading-relaxed">
                                          {textVal}
                                        </pre>
                                      ) : (
                                        <p className="max-h-24 overflow-y-auto text-xs sm:text-sm font-medium text-slate-100 leading-relaxed break-words">
                                          {textVal}
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
