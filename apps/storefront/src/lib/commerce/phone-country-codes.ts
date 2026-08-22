export type PhoneCountryCode = {
  iso2: string;
  flag: string;
  name: string;
  nameAr: string;
  dialCode: string;
  /** Valid lengths for the locally-entered mobile number shown next to the country code. */
  localNumberLengths: readonly number[];
  /** Remove one domestic trunk zero before composing the final E.164 number. */
  stripLeadingZero?: boolean;
};

// Authentication choices mirror the canonical GT Marketplace markets. England
// is represented by GB/United Kingdom so +44 is not duplicated under a fake ISO code.
export const PHONE_COUNTRY_CODES: PhoneCountryCode[] = [
  { iso2: "SA", flag: "🇸🇦", name: "Saudi Arabia", nameAr: "المملكة العربية السعودية", dialCode: "+966", localNumberLengths: [10], stripLeadingZero: true },
  { iso2: "AE", flag: "🇦🇪", name: "United Arab Emirates", nameAr: "الإمارات العربية المتحدة", dialCode: "+971", localNumberLengths: [10], stripLeadingZero: true },
  { iso2: "EG", flag: "🇪🇬", name: "Egypt", nameAr: "مصر", dialCode: "+20", localNumberLengths: [11], stripLeadingZero: true },
  { iso2: "KW", flag: "🇰🇼", name: "Kuwait", nameAr: "الكويت", dialCode: "+965", localNumberLengths: [8] },
  { iso2: "QA", flag: "🇶🇦", name: "Qatar", nameAr: "قطر", dialCode: "+974", localNumberLengths: [8] },
  { iso2: "OM", flag: "🇴🇲", name: "Oman", nameAr: "سلطنة عُمان", dialCode: "+968", localNumberLengths: [8] },
  { iso2: "BH", flag: "🇧🇭", name: "Bahrain", nameAr: "مملكة البحرين", dialCode: "+973", localNumberLengths: [8] },
  { iso2: "MA", flag: "🇲🇦", name: "Morocco", nameAr: "المغرب", dialCode: "+212", localNumberLengths: [10], stripLeadingZero: true },
  { iso2: "DZ", flag: "🇩🇿", name: "Algeria", nameAr: "الجزائر", dialCode: "+213", localNumberLengths: [10], stripLeadingZero: true },
  { iso2: "TN", flag: "🇹🇳", name: "Tunisia", nameAr: "تونس", dialCode: "+216", localNumberLengths: [8] },
  { iso2: "TR", flag: "🇹🇷", name: "Turkey", nameAr: "تركيا", dialCode: "+90", localNumberLengths: [11], stripLeadingZero: true },
  { iso2: "IT", flag: "🇮🇹", name: "Italy", nameAr: "إيطاليا", dialCode: "+39", localNumberLengths: [9, 10] },
  { iso2: "FR", flag: "🇫🇷", name: "France", nameAr: "فرنسا", dialCode: "+33", localNumberLengths: [10], stripLeadingZero: true },
  { iso2: "GB", flag: "🇬🇧", name: "United Kingdom (England)", nameAr: "المملكة المتحدة (إنجلترا)", dialCode: "+44", localNumberLengths: [11], stripLeadingZero: true },
  { iso2: "SE", flag: "🇸🇪", name: "Sweden", nameAr: "السويد", dialCode: "+46", localNumberLengths: [10], stripLeadingZero: true },
  { iso2: "CZ", flag: "🇨🇿", name: "Czech Republic", nameAr: "جمهورية التشيك", dialCode: "+420", localNumberLengths: [9] },
  { iso2: "CH", flag: "🇨🇭", name: "Switzerland", nameAr: "سويسرا", dialCode: "+41", localNumberLengths: [10], stripLeadingZero: true },
  { iso2: "CA", flag: "🇨🇦", name: "Canada", nameAr: "كندا", dialCode: "+1", localNumberLengths: [10] },
  { iso2: "US", flag: "🇺🇸", name: "United States", nameAr: "الولايات المتحدة", dialCode: "+1", localNumberLengths: [10] },
  { iso2: "CN", flag: "🇨🇳", name: "China", nameAr: "الصين", dialCode: "+86", localNumberLengths: [11] },
  { iso2: "JP", flag: "🇯🇵", name: "Japan", nameAr: "اليابان", dialCode: "+81", localNumberLengths: [10, 11], stripLeadingZero: true },
  { iso2: "KR", flag: "🇰🇷", name: "South Korea", nameAr: "كوريا الجنوبية", dialCode: "+82", localNumberLengths: [10, 11], stripLeadingZero: true },
  { iso2: "MY", flag: "🇲🇾", name: "Malaysia", nameAr: "ماليزيا", dialCode: "+60", localNumberLengths: [10, 11], stripLeadingZero: true },
  { iso2: "TW", flag: "🇹🇼", name: "Taiwan", nameAr: "تايوان", dialCode: "+886", localNumberLengths: [10], stripLeadingZero: true },
];

export const DEFAULT_PHONE_COUNTRY = PHONE_COUNTRY_CODES[0];
