export type PhoneCountryCode = {
  iso2: string;
  flag: string;
  name: string;
  nameAr: string;
  dialCode: string;
};

export const PHONE_COUNTRY_CODES: PhoneCountryCode[] = [
  { iso2: "SA", flag: "🇸🇦", name: "Saudi Arabia", nameAr: "السعودية", dialCode: "+966" },
  { iso2: "AE", flag: "🇦🇪", name: "United Arab Emirates", nameAr: "الإمارات", dialCode: "+971" },
  { iso2: "OM", flag: "🇴🇲", name: "Oman", nameAr: "عُمان", dialCode: "+968" },
  { iso2: "KW", flag: "🇰🇼", name: "Kuwait", nameAr: "الكويت", dialCode: "+965" },
  { iso2: "QA", flag: "🇶🇦", name: "Qatar", nameAr: "قطر", dialCode: "+974" },
  { iso2: "BH", flag: "🇧🇭", name: "Bahrain", nameAr: "البحرين", dialCode: "+973" },
  { iso2: "EG", flag: "🇪🇬", name: "Egypt", nameAr: "مصر", dialCode: "+20" },
  { iso2: "JO", flag: "🇯🇴", name: "Jordan", nameAr: "الأردن", dialCode: "+962" },
  { iso2: "MA", flag: "🇲🇦", name: "Morocco", nameAr: "المغرب", dialCode: "+212" },
  { iso2: "DZ", flag: "🇩🇿", name: "Algeria", nameAr: "الجزائر", dialCode: "+213" },
  { iso2: "TN", flag: "🇹🇳", name: "Tunisia", nameAr: "تونس", dialCode: "+216" },
  { iso2: "TR", flag: "🇹🇷", name: "Türkiye", nameAr: "تركيا", dialCode: "+90" },
  { iso2: "GB", flag: "🇬🇧", name: "United Kingdom", nameAr: "المملكة المتحدة", dialCode: "+44" },
  { iso2: "DE", flag: "🇩🇪", name: "Germany", nameAr: "ألمانيا", dialCode: "+49" },
  { iso2: "FR", flag: "🇫🇷", name: "France", nameAr: "فرنسا", dialCode: "+33" },
  { iso2: "IT", flag: "🇮🇹", name: "Italy", nameAr: "إيطاليا", dialCode: "+39" },
  { iso2: "ES", flag: "🇪🇸", name: "Spain", nameAr: "إسبانيا", dialCode: "+34" },
  { iso2: "US", flag: "🇺🇸", name: "United States", nameAr: "الولايات المتحدة", dialCode: "+1" },
  { iso2: "CA", flag: "🇨🇦", name: "Canada", nameAr: "كندا", dialCode: "+1" },
  { iso2: "CN", flag: "🇨🇳", name: "China", nameAr: "الصين", dialCode: "+86" },
  { iso2: "JP", flag: "🇯🇵", name: "Japan", nameAr: "اليابان", dialCode: "+81" },
  { iso2: "KR", flag: "🇰🇷", name: "South Korea", nameAr: "كوريا الجنوبية", dialCode: "+82" },
  { iso2: "IN", flag: "🇮🇳", name: "India", nameAr: "الهند", dialCode: "+91" },
  { iso2: "MY", flag: "🇲🇾", name: "Malaysia", nameAr: "ماليزيا", dialCode: "+60" },
  { iso2: "SG", flag: "🇸🇬", name: "Singapore", nameAr: "سنغافورة", dialCode: "+65" },
  { iso2: "ID", flag: "🇮🇩", name: "Indonesia", nameAr: "إندونيسيا", dialCode: "+62" },
  { iso2: "AU", flag: "🇦🇺", name: "Australia", nameAr: "أستراليا", dialCode: "+61" },
  { iso2: "NZ", flag: "🇳🇿", name: "New Zealand", nameAr: "نيوزيلندا", dialCode: "+64" },
  { iso2: "BR", flag: "🇧🇷", name: "Brazil", nameAr: "البرازيل", dialCode: "+55" },
  { iso2: "MX", flag: "🇲🇽", name: "Mexico", nameAr: "المكسيك", dialCode: "+52" },
  { iso2: "ZA", flag: "🇿🇦", name: "South Africa", nameAr: "جنوب أفريقيا", dialCode: "+27" },
];

export const DEFAULT_PHONE_COUNTRY = PHONE_COUNTRY_CODES[0];
