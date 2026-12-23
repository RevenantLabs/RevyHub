import type { Report } from "../types";
export function formatBatch(start: string, end: string): string { return `${start}–${end}`; }
export function formatSummary(report: Report): string { return `${report.streams.length} streams · ${report.batchCount} visible batches · ${report.truncatedStreams} truncated streams`; }
