import { truncateMiddle } from "@/core/lib/strings";
import {
  copy,
  fieldIssueCopy,
  kindCopy,
  unresolvedCopy
} from "@/features/transaction-dependencies/copy";
import type {
  AssetIdentity,
  DependencyReason,
  DraftSource,
  ExtractedProduction,
  ExtractedRequirement,
  ResultKind,
  SupportedOperationType,
  UnresolvedPrerequisite,
  ValidationIssue
} from "@/features/transaction-dependencies/types";

export function formatAssetLabel(asset: AssetIdentity | null): string {
  if (!asset) return copy.assetUnresolved;
  if (asset.isNative) return copy.assetNative;
  return `${asset.code} · ${truncateMiddle(asset.issuer ?? "", 4)}`;
}

export function formatAccount(account: string): string {
  return truncateMiddle(account, 4);
}

export function formatOperationType(type: SupportedOperationType): string {
  if (type === "createAccount") return copy.typeCreateAccount;
  if (type === "changeTrust") return copy.typeChangeTrust;
  return copy.typePayment;
}

export function formatReason(reason: DependencyReason): string {
  return reason === "account" ? copy.reasonAccount : copy.reasonTrustline;
}

export function formatKind(kind: ResultKind): string {
  return kindCopy[kind];
}

export function formatSource(source: DraftSource): string {
  if (source.kind === "file") return copy.sourceFile(source.name);
  if (source.kind === "sample") return copy.sourceSample;
  return copy.sourcePasted;
}

export function formatRequirement(requirement: ExtractedRequirement): string {
  const asset = requirement.asset ? formatAssetLabel(requirement.asset) : "";
  let text: string;
  if (requirement.kind === "account_absent") text = copy.needsAbsent(formatAccount(requirement.account));
  else if (
    requirement.kind === "source_trustline" ||
    requirement.kind === "destination_trustline" ||
    requirement.kind === "trustline_exists"
  ) {
    text = copy.needsTrustline(formatAccount(requirement.account), asset);
  } else {
    text = copy.needsAccount(formatAccount(requirement.account));
  }
  return requirement.satisfiedInternally ? `${text} (${copy.internallySatisfied})` : text;
}

export function formatProduction(production: ExtractedProduction): string {
  if (production.artifact.kind === "account") {
    return copy.producesAccount(formatAccount(production.artifact.account));
  }
  return copy.producesTrustline(
    formatAccount(production.artifact.account),
    production.artifact.assetKey
  );
}

export function formatIssue(issue: ValidationIssue): string {
  return `${issue.path}: ${fieldIssueCopy[issue.code]}`;
}

export function formatUnresolved(item: UnresolvedPrerequisite): string {
  return unresolvedCopy[item.kind];
}

export function formatAmount(value: string | null): string {
  return value ?? "—";
}
