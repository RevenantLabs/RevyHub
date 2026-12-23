/**
 * JSONC helpers for pasted simulation captures.
 *
 * Line comments (`// …`) and block comments are stripped while newlines inside
 * comments are kept, so a parse error still points at the line the user sees.
 */

export function stripJsonComments(input: string): string {
  let out = "";
  let i = 0;
  let inString = false;
  let escape = false;

  while (i < input.length) {
    const char = input[i];

    if (inString) {
      out += char;
      if (escape) escape = false;
      else if (char === "\\") escape = true;
      else if (char === '"') inString = false;
      i += 1;
      continue;
    }

    if (char === '"') {
      inString = true;
      out += char;
      i += 1;
      continue;
    }

    if (char === "/" && input[i + 1] === "/") {
      i += 2;
      while (i < input.length && input[i] !== "\n") i += 1;
      continue;
    }

    if (char === "/" && input[i + 1] === "*") {
      i += 2;
      while (i < input.length && !(input[i] === "*" && input[i + 1] === "/")) {
        if (input[i] === "\n") out += "\n";
        i += 1;
      }
      i += 2;
      continue;
    }

    out += char;
    i += 1;
  }

  return out;
}

/** 1-based line of a JSON.parse failure, when the engine reports one. */
export function jsonErrorLine(source: string, error: unknown): number | undefined {
  const message = error instanceof Error ? error.message : String(error);
  const lineMatch = /line (\d+)/i.exec(message);
  if (lineMatch) return Number(lineMatch[1]);

  const positionMatch = /position (\d+)/i.exec(message);
  if (!positionMatch) return undefined;
  const position = Number(positionMatch[1]);
  return source.slice(0, Math.max(0, position)).split("\n").length;
}

export function lineOfPathHint(source: string, needle: string): number | undefined {
  if (!needle) return undefined;
  const index = source.indexOf(needle);
  if (index < 0) return undefined;
  return source.slice(0, index).split("\n").length;
}
