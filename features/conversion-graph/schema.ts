import { err, ok, type Result } from "@/core/result/result";
import { parseAssetLabel } from "@/features/conversion-graph/lib/asset-identity";
import { containsSecretSeed, isSecretSeed } from "@/features/conversion-graph/lib/secret-scan";
import {
  MAX_ASSET_LABEL_CHARS,
  MAX_FILE_BYTES,
  MAX_HOP_LIMIT,
  MAX_SNAPSHOT_CHARS,
  MIN_HOP_LIMIT
} from "@/features/conversion-graph/lib/limits";
import { parseSnapshotObject, rootProvenance } from "@/features/conversion-graph/lib/snapshot-parse";
import type {
  ConversionGraphErrorCode,
  ConversionGraphForm,
  ConversionGraphInput,
  ValidationDetail
} from "@/features/conversion-graph/types";

type Parsed = Result<ConversionGraphInput, ConversionGraphErrorCode, ValidationDetail>;

function fail(code: ConversionGraphErrorCode, field: string): Parsed {
  return err(code, { field });
}

/** Bound a chosen file before any bytes are read into memory. */
export function assertFileBound(
  file: File
): Result<true, ConversionGraphErrorCode, ValidationDetail> {
  if (file.size > MAX_FILE_BYTES) return err("file_too_large", { field: "file" });
  return ok(true);
}

/**
 * Parse form fields into a validated request.
 *
 * Length is checked before JSON.parse. Secret seeds are rejected on prefix
 * and never copied into the error detail.
 */
export function parseConversionGraphInput(raw: ConversionGraphForm): Parsed {
  const snapshotText = raw.snapshot.trim();
  const hopText = raw.hopLimit.trim();
  const sourceText = raw.source.trim();
  const destinationText = raw.destination.trim();

  if (!snapshotText) return fail("empty_snapshot", "snapshot");
  if (snapshotText.length > MAX_SNAPSHOT_CHARS) return fail("input_too_large", "snapshot");
  if (containsSecretSeed(snapshotText)) {
    return err("secret_key", { field: "snapshot" });
  }
  if (isSecretSeed(sourceText) || isSecretSeed(destinationText)) {
    return err("secret_key", { field: isSecretSeed(sourceText) ? "source" : "destination" });
  }

  if (!hopText) return fail("empty_hop_limit", "hopLimit");
  if (!sourceText) return fail("empty_source", "source");
  if (!destinationText) return fail("empty_destination", "destination");

  if (sourceText.length > MAX_ASSET_LABEL_CHARS) return fail("input_too_large", "source");
  if (destinationText.length > MAX_ASSET_LABEL_CHARS) return fail("input_too_large", "destination");

  if (!/^[0-9]+$/.test(hopText)) return fail("invalid_hop_limit", "hopLimit");
  const hopLimit = Number(hopText);
  if (!Number.isInteger(hopLimit) || hopLimit < MIN_HOP_LIMIT || hopLimit > MAX_HOP_LIMIT) {
    return fail("invalid_hop_limit", "hopLimit");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(snapshotText) as unknown;
  } catch {
    return fail("invalid_json", "snapshot");
  }

  const snapshot = parseSnapshotObject(parsedJson);
  if (!snapshot.ok) {
    return err(snapshot.code, snapshot.detail);
  }

  const source = parseAssetLabel(sourceText);
  if (!source.ok) {
    return fail(source.code === "secret_key" ? "secret_key" : "invalid_source", "source");
  }
  const destination = parseAssetLabel(destinationText);
  if (!destination.ok) {
    return fail(
      destination.code === "secret_key" ? "secret_key" : "invalid_destination",
      "destination"
    );
  }

  return ok({
    snapshot: snapshot.value,
    hopLimit,
    source: source.value,
    destination: destination.value,
    rootProvenance: rootProvenance(snapshot.value)
  });
}
