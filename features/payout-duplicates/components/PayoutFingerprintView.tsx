import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/payout-duplicates/copy";
import {
  formatAmount,
  formatFingerprintKey,
  formatIssuer,
  formatMemoType,
  formatNetwork,
  formatSource
} from "@/features/payout-duplicates/lib/format";
import type { PayoutFingerprint } from "@/features/payout-duplicates/types";

export function PayoutFingerprintView({ fingerprints }: { fingerprints: PayoutFingerprint[] }) {
  const exclusions = fingerprints.flatMap((fingerprint) => fingerprint.exclusions);

  return (
    <div className="space-y-4">
      <section aria-labelledby="fingerprint-title">
        <h3 id="fingerprint-title" className="text-base font-bold text-[#172033]">
          {copy.fingerprintTitle}
        </h3>
        <ul className="mt-3 space-y-4">
          {fingerprints.map((fingerprint) => (
            <li
              key={fingerprint.source.path}
              className="rounded-md border border-[#c7d6e8] bg-white/70 p-3"
            >
              <p className="text-sm font-bold text-[#172033]">{formatSource(fingerprint.source)}</p>
              <p className="mt-1 break-all font-mono text-xs text-[#4e5c73]">
                {copy.fingerprintKeyLabel}: {formatFingerprintKey(fingerprint)}
              </p>
              <DataList
                items={[
                  {
                    label: copy.originalDestinationLabel,
                    value: fingerprint.original.destination,
                    mono: true
                  },
                  {
                    label: copy.normalizedDestinationLabel,
                    value: fingerprint.normalized.destination,
                    mono: true
                  },
                  {
                    label: copy.muxedIdLabel,
                    value: fingerprint.normalized.muxedId ?? copy.noMuxedId
                  },
                  { label: copy.networkLabel, value: formatNetwork(fingerprint.normalized.network) },
                  { label: copy.memoTypeLabel, value: formatMemoType(fingerprint.normalized.memoType) },
                  { label: copy.issuerLabel, value: formatIssuer(fingerprint.normalized.issuer), mono: true },
                  {
                    label: copy.amountLabel,
                    value: formatAmount(fingerprint.normalized.amount, fingerprint.normalized.stroops)
                  }
                ]}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="exclusions-title">
        <h3 id="exclusions-title" className="text-base font-bold text-[#172033]">
          {copy.exclusionTitle}
        </h3>
        {exclusions.length === 0 ? (
          <p className="mt-2 text-sm text-[#4e5c73]">{copy.noExclusions}</p>
        ) : (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#172033]">
            {exclusions.map((item) => (
              <li key={`${item.path}:${item.field}:${item.reason}`}>
                <span className="font-mono text-xs">{item.path}</span>
                {` · ${item.field}: ${item.reason}`}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
