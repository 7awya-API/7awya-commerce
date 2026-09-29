/** Parse only an explicit upper price bound; an unspecified budget stays unset. */
export function budgetFromQuery(query: string): number | null {
  const westernDigits = query.replace(/[٠-٩۰-۹]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660);
  });
  const amount = westernDigits.match(
    /(?:budget|under|below|ميزانية|بميزانية|تحت|أقل من|اقل من)\s*(?:of|than|عن|بـ)?\s*(\d+(?:[.,]\d{1,2})?)\s*(ألف|الف|thousand|k)?/i,
  );
  if (!amount) return null;
  const value = Number(amount[1]!.replace(",", ".")) * (amount[2] ? 1_000 : 1);
  return Number.isFinite(value) && value > 0 && value <= 1_000_000_000
    ? value
    : null;
}
