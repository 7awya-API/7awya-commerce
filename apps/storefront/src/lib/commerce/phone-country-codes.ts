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

// Authentication country choices intentionally match the seven supported GT Marketplace
// markets shown by the mobile storefront: GCC + Egypt. Do not add non-commerce markets here.
export const PHONE_COUNTRY_CODES: PhoneCountryCode[] = [
  {
    iso2: "SA",
    flag: "🇸🇦",
    name: "Saudi Arabia",
    nameAr: "المملكة العربية السعودية",
    dialCode: "+966",
    localNumberLengths: [10],
    stripLeadingZero: true,
  },
  {
    iso2: "AE",
    flag: "🇦🇪",
    name: "United Arab Emirates",
    nameAr: "الإمارات العربية المتحدة",
    dialCode: "+971",
    localNumberLengths: [10],
    stripLeadingZero: true,
  },
  {
    iso2: "EG",
    flag: "🇪🇬",
    name: "Egypt",
    nameAr: "مصر",
    dialCode: "+20",
    localNumberLengths: [11],
    stripLeadingZero: true,
  },
  {
    iso2: "KW",
    flag: "🇰🇼",
    name: "Kuwait",
    nameAr: "الكويت",
    dialCode: "+965",
    localNumberLengths: [8],
  },
  {
    iso2: "QA",
    flag: "🇶🇦",
    name: "Qatar",
    nameAr: "قطر",
    dialCode: "+974",
    localNumberLengths: [8],
  },
  {
    iso2: "OM",
    flag: "🇴🇲",
    name: "Oman",
    nameAr: "سلطنة عُمان",
    dialCode: "+968",
    localNumberLengths: [8],
  },
  {
    iso2: "BH",
    flag: "🇧🇭",
    name: "Bahrain",
    nameAr: "مملكة البحرين",
    dialCode: "+973",
    localNumberLengths: [8],
  },
];

export const DEFAULT_PHONE_COUNTRY = PHONE_COUNTRY_CODES[0];
