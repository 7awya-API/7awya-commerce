export type AutomotiveVerificationEvidence = {
  claim: "oem" | "manufacturer-verified";
  manufacturerName: string;
  sourceReference: string;
  verifiedAt: string;
  verifiedBy: "manufacturer" | "authorized-distributor" | "garhy-tech";
  partNumber?: string;
};

export type AutomotiveVerificationClaim = {
  label: string;
  detail: string;
};

function hasVerifiableEvidence(
  evidence: AutomotiveVerificationEvidence | null | undefined,
): evidence is AutomotiveVerificationEvidence {
  if (!evidence) return false;
  const manufacturerName = evidence.manufacturerName.trim();
  const sourceReference = evidence.sourceReference.trim();
  const verifiedAt = Date.parse(evidence.verifiedAt);

  return (
    ["oem", "manufacturer-verified"].includes(evidence.claim) &&
    manufacturerName.length >= 2 &&
    sourceReference.length >= 8 &&
    Number.isFinite(verifiedAt) &&
    verifiedAt <= Date.now() &&
    ["manufacturer", "authorized-distributor", "garhy-tech"].includes(evidence.verifiedBy)
  );
}

/**
 * Returns a commercial verification claim only when the product carries a
 * complete evidence record. Missing or partial supplier data intentionally
 * produces no badge and no implied OEM/manufacturer claim.
 */
export function getAutomotiveVerificationClaim(
  evidence: AutomotiveVerificationEvidence | null | undefined,
  locale: string,
): AutomotiveVerificationClaim | null {
  if (!hasVerifiableEvidence(evidence)) return null;

  const arabic = locale.toLowerCase().startsWith("ar");
  const label =
    evidence.claim === "oem"
      ? arabic
        ? "OEM موثق"
        : "OEM verified"
      : arabic
        ? "موثق من المصنع"
        : "Manufacturer verified";
  const partNumber = evidence.partNumber?.trim();

  return {
    label,
    detail: partNumber
      ? `${evidence.manufacturerName.trim()} · ${partNumber}`
      : evidence.manufacturerName.trim(),
  };
}
