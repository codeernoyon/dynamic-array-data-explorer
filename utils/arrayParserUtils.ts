import { DynamicRecord, ParseErrorDetail, Token } from "./visualizerTypes";

export function formatCellValue(val: unknown): string {
  if (val === null || val === undefined) return "-";
  if (typeof val === "object") {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

export function coerceEditedValue(
  rawVal: string,
  originalVal: unknown,
): unknown {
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

export function extractVariableName(rawInput: string): string {
  const match = rawInput.match(
    /^\s*(?:export\s+)?(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?::\s*[^=]+)?=\s*/m,
  );
  return match?.[1] ?? "visualizedRecords";
}

export function serializeRecordsToCode(
  records: DynamicRecord[],
  varName: string,
): string {
  return `const ${varName} =${JSON.stringify(records, null, 2)};`;
}

export function normalizeItemsToRecords(parsed: unknown[]): DynamicRecord[] {
  return parsed.map((entry, idx) => {
    if (entry !== null && typeof entry === "object" && !Array.isArray(entry)) {
      return entry as DynamicRecord;
    }
    return { index: idx + 1, value: entry };
  });
}

export function extractArrayFromPayload(payload: unknown): unknown[] | null {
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

export function tokenizeArrayCode(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch === " " || ch === "\t" || ch === "\r") {
      i++;
      continue;
    }

    if (ch === "/" && next === "/") {
      i += 2;
      while (i < source.length && source[i] !== "\n") {
        i++;
      }
      continue;
    }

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

export function parseTokensToArray(tokens: Token[]): unknown[] {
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

export function parseAnyArray(rawInput: string): {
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
