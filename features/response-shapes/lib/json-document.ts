import { err, ok, type Result } from "@/core/result/result";
import {
  MAX_JSON_DEPTH,
  MAX_JSON_NODES,
  MAX_STRING_LENGTH
} from "@/features/response-shapes/lib/limits";
import type { JsonNode, ResponseShapesErrorCode } from "@/features/response-shapes/types";

export interface JsonParseFailure {
  line: number;
  column: number;
}

type ParseResult = Result<JsonNode, ResponseShapesErrorCode, JsonParseFailure>;

interface Cursor {
  text: string;
  index: number;
  line: number;
  column: number;
  nodes: number;
}

function fail(cursor: Cursor, code: ResponseShapesErrorCode): ParseResult {
  return err(code, { line: cursor.line, column: cursor.column });
}

function peek(cursor: Cursor): string {
  return cursor.text[cursor.index] ?? "";
}

function advance(cursor: Cursor): string {
  const char = cursor.text[cursor.index] ?? "";
  cursor.index += 1;
  if (char === "\n") {
    cursor.line += 1;
    cursor.column = 1;
  } else {
    cursor.column += 1;
  }
  return char;
}

function skipWhitespace(cursor: Cursor): void {
  while (cursor.index < cursor.text.length) {
    const char = peek(cursor);
    if (char === " " || char === "\t" || char === "\n" || char === "\r") {
      advance(cursor);
      continue;
    }
    break;
  }
}

function countNode(cursor: Cursor): ResponseShapesErrorCode | null {
  cursor.nodes += 1;
  return cursor.nodes > MAX_JSON_NODES ? "too_many_nodes" : null;
}

function parseString(cursor: Cursor): Result<string, ResponseShapesErrorCode, JsonParseFailure> {
  if (advance(cursor) !== '"') return err("malformed_json", { line: cursor.line, column: cursor.column });
  let value = "";
  while (cursor.index < cursor.text.length) {
    const char = advance(cursor);
    if (char === '"') {
      if (value.length > MAX_STRING_LENGTH) {
        return err("input_too_large", { line: cursor.line, column: cursor.column });
      }
      return ok(value);
    }
    if (char === "\\") {
      const escaped = advance(cursor);
      const mapped: Record<string, string> = {
        '"': '"',
        "\\": "\\",
        "/": "/",
        b: "\b",
        f: "\f",
        n: "\n",
        r: "\r",
        t: "\t"
      };
      if (escaped === "u") {
        let hex = "";
        for (let i = 0; i < 4; i += 1) hex += advance(cursor);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
          return err("malformed_json", { line: cursor.line, column: cursor.column });
        }
        value += String.fromCharCode(Number.parseInt(hex, 16));
        continue;
      }
      if (!(escaped in mapped)) {
        return err("malformed_json", { line: cursor.line, column: cursor.column });
      }
      value += mapped[escaped];
      continue;
    }
    if (char < " ") return err("malformed_json", { line: cursor.line, column: cursor.column });
    value += char;
    if (value.length > MAX_STRING_LENGTH) {
      return err("input_too_large", { line: cursor.line, column: cursor.column });
    }
  }
  return err("malformed_json", { line: cursor.line, column: cursor.column });
}

function parseNumber(cursor: Cursor): Result<string, ResponseShapesErrorCode, JsonParseFailure> {
  const start = cursor.index;
  if (peek(cursor) === "-") advance(cursor);
  if (peek(cursor) === "0") {
    advance(cursor);
  } else if (peek(cursor) >= "1" && peek(cursor) <= "9") {
    while (peek(cursor) >= "0" && peek(cursor) <= "9") advance(cursor);
  } else {
    return err("malformed_json", { line: cursor.line, column: cursor.column });
  }
  if (peek(cursor) === ".") {
    advance(cursor);
    if (peek(cursor) < "0" || peek(cursor) > "9") {
      return err("malformed_json", { line: cursor.line, column: cursor.column });
    }
    while (peek(cursor) >= "0" && peek(cursor) <= "9") advance(cursor);
  }
  if (peek(cursor) === "e" || peek(cursor) === "E") {
    advance(cursor);
    if (peek(cursor) === "+" || peek(cursor) === "-") advance(cursor);
    if (peek(cursor) < "0" || peek(cursor) > "9") {
      return err("malformed_json", { line: cursor.line, column: cursor.column });
    }
    while (peek(cursor) >= "0" && peek(cursor) <= "9") advance(cursor);
  }
  return ok(cursor.text.slice(start, cursor.index));
}

function parseLiteral(cursor: Cursor, literal: string, node: JsonNode): ParseResult {
  for (const expected of literal) {
    if (advance(cursor) !== expected) {
      return fail(cursor, "malformed_json");
    }
  }
  return ok(node);
}

function parseValue(cursor: Cursor, depth: number): ParseResult {
  skipWhitespace(cursor);
  if (depth > MAX_JSON_DEPTH) return fail(cursor, "too_deep");
  const overflow = countNode(cursor);
  if (overflow) return fail(cursor, overflow);

  const char = peek(cursor);
  if (char === "n") return parseLiteral(cursor, "null", { type: "null" });
  if (char === "t") return parseLiteral(cursor, "true", { type: "boolean", value: true });
  if (char === "f") return parseLiteral(cursor, "false", { type: "boolean", value: false });
  if (char === '"') {
    const parsed = parseString(cursor);
    return parsed.ok ? ok({ type: "string", value: parsed.value }) : parsed;
  }
  if (char === "-" || (char >= "0" && char <= "9")) {
    const parsed = parseNumber(cursor);
    return parsed.ok ? ok({ type: "number", raw: parsed.value }) : parsed;
  }
  if (char === "[") return parseArray(cursor, depth);
  if (char === "{") return parseObject(cursor, depth);
  return fail(cursor, "malformed_json");
}

function parseArray(cursor: Cursor, depth: number): ParseResult {
  advance(cursor);
  const items: JsonNode[] = [];
  skipWhitespace(cursor);
  if (peek(cursor) === "]") {
    advance(cursor);
    return ok({ type: "array", items });
  }
  while (cursor.index < cursor.text.length) {
    const item = parseValue(cursor, depth + 1);
    if (!item.ok) return item;
    items.push(item.value);
    skipWhitespace(cursor);
    if (peek(cursor) === ",") {
      advance(cursor);
      skipWhitespace(cursor);
      if (peek(cursor) === "]") return fail(cursor, "malformed_json");
      continue;
    }
    if (peek(cursor) === "]") {
      advance(cursor);
      return ok({ type: "array", items });
    }
    return fail(cursor, "malformed_json");
  }
  return fail(cursor, "malformed_json");
}

function parseObject(cursor: Cursor, depth: number): ParseResult {
  advance(cursor);
  const entries: { key: string; value: JsonNode }[] = [];
  const seen = new Set<string>();
  skipWhitespace(cursor);
  if (peek(cursor) === "}") {
    advance(cursor);
    return ok({ type: "object", entries });
  }
  while (cursor.index < cursor.text.length) {
    skipWhitespace(cursor);
    if (peek(cursor) !== '"') return fail(cursor, "malformed_json");
    const key = parseString(cursor);
    if (!key.ok) return key;
    if (seen.has(key.value)) return fail(cursor, "malformed_json");
    seen.add(key.value);
    skipWhitespace(cursor);
    if (advance(cursor) !== ":") return fail(cursor, "malformed_json");
    const value = parseValue(cursor, depth + 1);
    if (!value.ok) return value;
    entries.push({ key: key.value, value: value.value });
    skipWhitespace(cursor);
    if (peek(cursor) === ",") {
      advance(cursor);
      skipWhitespace(cursor);
      if (peek(cursor) === "}") return fail(cursor, "malformed_json");
      continue;
    }
    if (peek(cursor) === "}") {
      advance(cursor);
      return ok({ type: "object", entries });
    }
    return fail(cursor, "malformed_json");
  }
  return fail(cursor, "malformed_json");
}

/**
 * Parses a JSON document while keeping number tokens exact.
 *
 * `JSON.parse` is not used: it would round integers above
 * `Number.MAX_SAFE_INTEGER`. Depth and node counts are bounded during the walk.
 */
export function parseJsonDocument(text: string): ParseResult {
  const cursor: Cursor = { text, index: 0, line: 1, column: 1, nodes: 0 };
  const value = parseValue(cursor, 1);
  if (!value.ok) return value;
  skipWhitespace(cursor);
  if (cursor.index !== cursor.text.length) return fail(cursor, "malformed_json");
  return value;
}

export function objectGet(node: JsonNode, key: string): JsonNode | undefined {
  if (node.type !== "object") return undefined;
  return node.entries.find((entry) => entry.key === key)?.value;
}

export function asString(node: JsonNode | undefined): string | null {
  return node?.type === "string" ? node.value : null;
}
