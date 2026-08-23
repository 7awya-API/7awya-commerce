import type { MarketLocale } from "@/lib/commerce/markets";

export type MarketCategoryKey =
  | "phones"
  | "computers"
  | "tablets"
  | "tv"
  | "gaming"
  | "audio"
  | "cameras"
  | "wearables"
  | "appliances"
  | "kitchen"
  | "home"
  | "fashion"
  | "shoes"
  | "beauty"
  | "perfumes"
  | "watches"
  | "grocery"
  | "baby"
  | "toys"
  | "sports"
  | "agriculturalSeeds"
  | "agriculturalPesticides"
  | "agriculturalMachinery"
  | "irrigationEquipment"
  | "automotive"
  | "automotiveParts"
  | "tools"
  | "office"
  | "books"
  | "travel"
  | "apparelManufacturing"
  | "localProducts"
  | "internationalProducts";

export const MARKET_CATEGORY_KEYS: MarketCategoryKey[] = [
  "phones",
  "computers",
  "tablets",
  "tv",
  "gaming",
  "audio",
  "cameras",
  "wearables",
  "appliances",
  "kitchen",
  "home",
  "fashion",
  "shoes",
  "beauty",
  "perfumes",
  "watches",
  "grocery",
  "baby",
  "toys",
  "sports",
  "agriculturalSeeds",
  "agriculturalPesticides",
  "agriculturalMachinery",
  "irrigationEquipment",
  "automotive",
  "automotiveParts",
  "tools",
  "office",
  "books",
  "travel",
  "apparelManufacturing",
  "localProducts",
  "internationalProducts",
];

type CapabilityCopy = {
  title: string;
  body: string;
};

type MarketExperience = {
  locale: MarketLocale | "en" | "ar";
  dir: "rtl" | "ltr";
  searchPrefix: string;
  searchTerms: string[];
  marqueeBadge: string;
  marqueeMessages: string[];
  hero: {
    eyebrow: string;
    title: string;
    accent: string;
    subtitle: string;
    primary: string;
    secondary: string;
    shipping: string;
    payment: string;
  };
  universe: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    labels: Record<MarketCategoryKey, string>;
    manufacturingBadge: string;
  };
  capabilities: {
    eyebrow: string;
    title: string;
    subtitle: string;
    shipping: CapabilityCopy;
    cod: CapabilityCopy;
    offers: CapabilityCopy;
    manufacturing: CapabilityCopy;
  };
};

const AR_LABELS: Record<MarketCategoryKey, string> = {
  phones: "الهواتف والموبايلات",
  computers: "الكمبيوتر واللابتوب",
  tablets: "التابلت والأجهزة اللوحية",
  tv: "التلفزيونات والشاشات",
  gaming: "الألعاب والبلايستيشن",
  audio: "الصوتيات والسماعات",
  cameras: "الكاميرات والتصوير",
  wearables: "الساعات والأجهزة الذكية",
  appliances: "الأجهزة المنزلية",
  kitchen: "المطبخ والأجهزة الصغيرة",
  home: "المنزل والأثاث",
  fashion: "الأزياء والملابس",
  shoes: "الأحذية والشنط",
  beauty: "الجمال والعناية",
  perfumes: "العطور",
  watches: "الساعات والإكسسوارات",
  grocery: "البقالة والمنتجات اليومية",
  baby: "الأم والطفل",
  toys: "الألعاب والهوايات",
  sports: "الرياضة واللياقة",
  agriculturalSeeds: "البذور الزراعية",
  agriculturalPesticides: "المبيدات الزراعية",
  agriculturalMachinery: "الآلات الزراعية",
  irrigationEquipment: "آلات ومعدات الري",
  automotive: "السيارات",
  automotiveParts: "قطع غيار السيارات",
  tools: "العدد والأدوات",
  office: "المكاتب والأعمال",
  books: "الكتب والقرطاسية",
  travel: "السفر والحقائب",
  apparelManufacturing: "تصنيع الملابس حسب الطلب",
  localProducts: "منتجات محلية",
  internationalProducts: "منتجات دولية",
};

const EN_LABELS: Record<MarketCategoryKey, string> = {
  phones: "Phones & mobiles",
  computers: "Computers & laptops",
  tablets: "Tablets",
  tv: "TVs & displays",
  gaming: "Gaming & consoles",
  audio: "Audio & headphones",
  cameras: "Cameras & imaging",
  wearables: "Watches & wearables",
  appliances: "Home appliances",
  kitchen: "Kitchen & small appliances",
  home: "Home & furniture",
  fashion: "Fashion & apparel",
  shoes: "Shoes & bags",
  beauty: "Beauty & personal care",
  perfumes: "Perfumes",
  watches: "Watches & accessories",
  grocery: "Grocery & daily essentials",
  baby: "Mother & baby",
  toys: "Toys & hobbies",
  sports: "Sports & fitness",
  agriculturalSeeds: "Agricultural Seeds",
  agriculturalPesticides: "Agricultural Pesticides",
  agriculturalMachinery: "Agricultural Machinery",
  irrigationEquipment: "Irrigation Equipment",
  automotive: "Cars",
  automotiveParts: "Automotive Parts",
  tools: "Tools & hardware",
  office: "Office & business",
  books: "Books & stationery",
  travel: "Travel & luggage",
  apparelManufacturing: "Made-to-order apparel manufacturing",
  localProducts: "Local products",
  internationalProducts: "International products",
};

const DE_LABELS: Record<MarketCategoryKey, string> = {
  phones: "Smartphones & Mobiltelefone",
  computers: "Computer & Laptops",
  tablets: "Tablets",
  tv: "TV & Displays",
  gaming: "Gaming & Konsolen",
  audio: "Audio & Kopfhörer",
  cameras: "Kameras & Fotografie",
  wearables: "Smartwatches & Wearables",
  appliances: "Haushaltsgeräte",
  kitchen: "Küche & Kleingeräte",
  home: "Wohnen & Möbel",
  fashion: "Mode & Bekleidung",
  shoes: "Schuhe & Taschen",
  beauty: "Beauty & Pflege",
  perfumes: "Parfüm",
  watches: "Uhren & Accessoires",
  grocery: "Lebensmittel & Alltag",
  baby: "Baby & Familie",
  toys: "Spielzeug & Hobby",
  sports: "Sport & Fitness",
  agriculturalSeeds: "Landwirtschaftliches Saatgut",
  agriculturalPesticides: "Pflanzenschutzmittel",
  agriculturalMachinery: "Landmaschinen",
  irrigationEquipment: "Bewässerungstechnik",
  automotive: "Fahrzeuge",
  automotiveParts: "Autoteile",
  tools: "Werkzeug & Baumarkt",
  office: "Büro & Business",
  books: "Bücher & Schreibwaren",
  travel: "Reise & Gepäck",
  apparelManufacturing: "Bekleidungsfertigung nach Auftrag",
  localProducts: "Lokale Produkte",
  internationalProducts: "Internationale Produkte",
};

const FR_LABELS: Record<MarketCategoryKey, string> = {
  phones: "Téléphones & mobiles",
  computers: "Ordinateurs & portables",
  tablets: "Tablettes",
  tv: "TV & écrans",
  gaming: "Gaming & consoles",
  audio: "Audio & écouteurs",
  cameras: "Photo & caméras",
  wearables: "Montres & objets connectés",
  appliances: "Électroménager",
  kitchen: "Cuisine & petit électroménager",
  home: "Maison & mobilier",
  fashion: "Mode & vêtements",
  shoes: "Chaussures & sacs",
  beauty: "Beauté & soins",
  perfumes: "Parfums",
  watches: "Montres & accessoires",
  grocery: "Épicerie & quotidien",
  baby: "Bébé & famille",
  toys: "Jouets & loisirs",
  sports: "Sport & fitness",
  agriculturalSeeds: "Semences agricoles",
  agriculturalPesticides: "Produits phytosanitaires",
  agriculturalMachinery: "Machines agricoles",
  irrigationEquipment: "Équipements d’irrigation",
  automotive: "Voitures",
  automotiveParts: "Pièces automobiles",
  tools: "Outils & bricolage",
  office: "Bureau & entreprise",
  books: "Livres & papeterie",
  travel: "Voyage & bagages",
  apparelManufacturing: "Fabrication de vêtements sur commande",
  localProducts: "Produits locaux",
  internationalProducts: "Produits internationaux",
};

const IT_LABELS: Record<MarketCategoryKey, string> = {
  phones: "Telefoni & smartphone",
  computers: "Computer & laptop",
  tablets: "Tablet",
  tv: "TV & display",
  gaming: "Gaming & console",
  audio: "Audio & cuffie",
  cameras: "Fotocamere & imaging",
  wearables: "Smartwatch & wearable",
  appliances: "Elettrodomestici",
  kitchen: "Cucina & piccoli elettrodomestici",
  home: "Casa & arredamento",
  fashion: "Moda & abbigliamento",
  shoes: "Scarpe & borse",
  beauty: "Bellezza & cura personale",
  perfumes: "Profumi",
  watches: "Orologi & accessori",
  grocery: "Alimentari & quotidiano",
  baby: "Mamma & bambino",
  toys: "Giochi & hobby",
  sports: "Sport & fitness",
  agriculturalSeeds: "Sementi agricole",
  agriculturalPesticides: "Pesticidi agricoli",
  agriculturalMachinery: "Macchine agricole",
  irrigationEquipment: "Attrezzature per l'irrigazione",
  automotive: "Auto",
  automotiveParts: "Ricambi auto",
  tools: "Utensili & ferramenta",
  office: "Ufficio & business",
  books: "Libri & cartoleria",
  travel: "Viaggi & bagagli",
  apparelManufacturing: "Produzione abbigliamento su ordinazione",
  localProducts: "Prodotti locali",
  internationalProducts: "Prodotti internazionali",
};

const ZH_LABELS: Record<MarketCategoryKey, string> = {
  phones: "手机与移动设备",
  computers: "电脑与笔记本",
  tablets: "平板电脑",
  tv: "电视与显示器",
  gaming: "游戏与主机",
  audio: "音频与耳机",
  cameras: "相机与影像",
  wearables: "智能手表与穿戴设备",
  appliances: "家用电器",
  kitchen: "厨房与小家电",
  home: "家居与家具",
  fashion: "时尚与服装",
  shoes: "鞋靴与箱包",
  beauty: "美妆与护理",
  perfumes: "香水",
  watches: "腕表与配饰",
  grocery: "食品与日用品",
  baby: "母婴",
  toys: "玩具与爱好",
  sports: "运动与健身",
  agriculturalSeeds: "农业种子",
  agriculturalPesticides: "农用农药",
  agriculturalMachinery: "农业机械",
  irrigationEquipment: "灌溉设备",
  automotive: "汽车",
  automotiveParts: "汽车零部件",
  tools: "工具与五金",
  office: "办公与商务",
  books: "图书与文具",
  travel: "旅行与行李",
  apparelManufacturing: "服装定制生产",
  localProducts: "本地商品",
  internationalProducts: "国际商品",
};

const JA_LABELS: Record<MarketCategoryKey, string> = {
  phones: "スマートフォン・携帯",
  computers: "パソコン・ノートPC",
  tablets: "タブレット",
  tv: "テレビ・ディスプレイ",
  gaming: "ゲーム・コンソール",
  audio: "オーディオ・ヘッドホン",
  cameras: "カメラ・撮影機器",
  wearables: "スマートウォッチ・ウェアラブル",
  appliances: "家電",
  kitchen: "キッチン・小型家電",
  home: "ホーム・家具",
  fashion: "ファッション・衣料",
  shoes: "靴・バッグ",
  beauty: "美容・パーソナルケア",
  perfumes: "香水",
  watches: "時計・アクセサリー",
  grocery: "食品・日用品",
  baby: "ベビー・ファミリー",
  toys: "おもちゃ・ホビー",
  sports: "スポーツ・フィットネス",
  agriculturalSeeds: "農業用種子",
  agriculturalPesticides: "農薬",
  agriculturalMachinery: "農業機械",
  irrigationEquipment: "灌漑設備",
  automotive: "自動車",
  automotiveParts: "自動車部品",
  tools: "工具・DIY",
  office: "オフィス・ビジネス",
  books: "書籍・文具",
  travel: "旅行・バッグ",
  apparelManufacturing: "受注アパレル製造",
  localProducts: "ローカル商品",
  internationalProducts: "海外商品",
};

const MS_LABELS: Record<MarketCategoryKey, string> = {
  phones: "Telefon & mudah alih",
  computers: "Komputer & komputer riba",
  tablets: "Tablet",
  tv: "TV & paparan",
  gaming: "Permainan & konsol",
  audio: "Audio & fon kepala",
  cameras: "Kamera & pengimejan",
  wearables: "Jam pintar & boleh pakai",
  appliances: "Peralatan rumah",
  kitchen: "Dapur & perkakas kecil",
  home: "Rumah & perabot",
  fashion: "Fesyen & pakaian",
  shoes: "Kasut & beg",
  beauty: "Kecantikan & penjagaan diri",
  perfumes: "Minyak wangi",
  watches: "Jam & aksesori",
  grocery: "Barangan runcit & harian",
  baby: "Ibu & bayi",
  toys: "Mainan & hobi",
  sports: "Sukan & kecergasan",
  agriculturalSeeds: "Benih pertanian",
  agriculturalPesticides: "Racun perosak pertanian",
  agriculturalMachinery: "Jentera pertanian",
  irrigationEquipment: "Peralatan pengairan",
  automotive: "Kereta",
  automotiveParts: "Alat ganti automotif",
  tools: "Alatan & perkakasan",
  office: "Pejabat & perniagaan",
  books: "Buku & alat tulis",
  travel: "Perjalanan & bagasi",
  apparelManufacturing: "Pembuatan pakaian mengikut tempahan",
  localProducts: "Produk tempatan",
  internationalProducts: "Produk antarabangsa",
};

const AR_BASE: MarketExperience = {
  locale: "ar",
  dir: "rtl",
  searchPrefix: "ابحث عن",
  searchTerms: [
    "آيفون وهواتف ذكية",
    "لابتوبات وكمبيوتر",
    "تلفزيونات وشاشات",
    "بلايستيشن وألعاب",
    "سماعات وإكسسوارات",
    "أجهزة منزلية ومطبخ",
    "أزياء وأحذية",
    "عطور ومنتجات عناية",
    "منتجات محلية ودولية",
    "تصنيع ملابس حسب الطلب",
  ],
  marqueeBadge: "قريبًا",
  marqueeMessages: [
    "قريبًا: الافتتاح والنشر الرسمي لـ GARHY TECH",
    "جارٍ استكمال إعدادات المنصة وتجهيز التراخيص الرسمية قبل الإطلاق",
    "سيُتاح شحن محلي ودولي مع خيارات توصيل تُحدد حسب الدولة والطلب",
    "الدفع عند الاستلام سيكون متاحًا للطلبات والأسواق المؤهلة",
    "عروض حصرية سنعلن عنها قبل الافتتاح مباشرة",
    "نعمل على تجهيز أقسام واسعة لمنتجات محلية ودولية في مكان واحد",
    "قسم خاص لتصنيع الملابس للتجار ومكاتب الجملة والأفراد حول العالم بأسعار تنافسية",
    "GARHY TECH جاهزة للتحدي… هل من منافس؟ 😉",
  ],
  hero: {
    eyebrow: "GARHY TECH · GT MARKETPLACE",
    title: "منصة واحدة للتجارة",
    accent: "من المحلي إلى العالمي.",
    subtitle:
      "نعمل على تجهيز تجربة تسوق عالمية تجمع المنتجات المحلية والدولية، مع شحن محلي ودولي وخيارات دفع مرنة حسب كل سوق.",
    primary: "استعرض المنصة",
    secondary: "اكتشف الأقسام",
    shipping: "شحن محلي ودولي عند الإطلاق",
    payment: "الدفع عند الاستلام للأسواق المؤهلة",
  },
  universe: {
    eyebrow: "عالم GARHY TECH",
    title: "أقسام كثيرة. تجربة واحدة.",
    subtitle:
      "خريطة الأقسام المستهدفة للإطلاق؛ تظهر المنتجات الفعلية وأسعارها فقط عندما تتوفر بياناتها الموثوقة في الكتالوج.",
    viewAll: "استعرض الكتالوج",
    labels: AR_LABELS,
    manufacturingBadge: "B2B + B2C",
  },
  capabilities: {
    eyebrow: "تجهيزات الإطلاق",
    title: "مصممة لتجارة تتخطى الحدود",
    subtitle:
      "هذه المزايا قيد الإعداد للإطلاق الرسمي، وسيتم تفعيل كل سوق وفق التراخيص والشحن والدفع المتاح فعليًا.",
    shipping: {
      title: "شحن محلي ودولي",
      body: "خيارات شحن داخلية ودولية تُحسب بحسب الدولة والعنوان والطلب عند تفعيل السوق.",
    },
    cod: {
      title: "الدفع عند الاستلام",
      body: "سيظهر تلقائيًا عندما يكون متاحًا للبلد والطلب وطريقة الشحن المختارة.",
    },
    offers: {
      title: "عروض افتتاح حصرية",
      body: "سيتم الإعلان عن عروض الافتتاح قبل الإطلاق الرسمي مباشرة بدون عرض خصومات غير مؤكدة مسبقًا.",
    },
    manufacturing: {
      title: "تصنيع ملابس عالمي",
      body: "خدمة مخصصة للتجار ومكاتب الجملة والأفراد حول العالم، بمرونة إنتاج وأسعار تنافسية حسب الطلب.",
    },
  },
};

const EN_BASE: MarketExperience = {
  locale: "en",
  dir: "ltr",
  searchPrefix: "Search for",
  searchTerms: [
    "iPhone and smartphones",
    "laptops and computers",
    "TVs and displays",
    "gaming and PlayStation",
    "audio and accessories",
    "home and kitchen appliances",
    "fashion and footwear",
    "perfume and beauty",
    "local and international products",
    "made-to-order apparel manufacturing",
  ],
  marqueeBadge: "COMING SOON",
  marqueeMessages: [
    "Coming soon: the official launch of GARHY TECH",
    "Platform configuration and official licensing preparations are in progress",
    "Local and international shipping options are being prepared by market and order",
    "Cash on delivery will be available for eligible markets and orders",
    "Exclusive launch offers will be announced immediately before opening",
    "A broad catalog of local and international product categories is being prepared",
    "A dedicated apparel manufacturing service is planned for traders, wholesalers and individuals worldwide at competitive pricing",
    "GARHY TECH is getting ready for the challenge… any competitors? 😉",
  ],
  hero: {
    eyebrow: "GARHY TECH · GT MARKETPLACE",
    title: "One commerce platform.",
    accent: "Local to global.",
    subtitle:
      "We are preparing a global shopping experience for local and international products, with market-aware shipping and flexible payment options.",
    primary: "Explore the platform",
    secondary: "Browse categories",
    shipping: "Local & international shipping at launch",
    payment: "Cash on delivery for eligible markets",
  },
  universe: {
    eyebrow: "THE GARHY TECH UNIVERSE",
    title: "More categories. One experience.",
    subtitle:
      "This is the planned launch category map. Real products and prices appear only when trusted catalog data is available.",
    viewAll: "Explore catalog",
    labels: EN_LABELS,
    manufacturingBadge: "B2B + B2C",
  },
  capabilities: {
    eyebrow: "LAUNCH CAPABILITIES",
    title: "Built for commerce across borders",
    subtitle:
      "These capabilities are being prepared for official launch and will activate per market only when licensing, shipping and payment support are actually ready.",
    shipping: {
      title: "Local & international shipping",
      body: "Domestic and cross-border options will be calculated for the selected country, address and order.",
    },
    cod: {
      title: "Cash on delivery",
      body: "COD will appear automatically only when the destination, order and selected shipping method are eligible.",
    },
    offers: {
      title: "Exclusive launch offers",
      body: "Opening offers will be announced immediately before official launch without publishing unconfirmed discounts in advance.",
    },
    manufacturing: {
      title: "Global apparel manufacturing",
      body: "A service for traders, wholesale offices and individuals worldwide, with flexible production and competitive order-based pricing.",
    },
  },
};

function arabicExperience(
  locale: MarketLocale,
  messages: string[],
  subtitle: string,
): MarketExperience {
  return {
    ...AR_BASE,
    locale,
    marqueeMessages: messages,
    hero: { ...AR_BASE.hero, subtitle },
  };
}

const experiences: Partial<Record<MarketLocale | "en" | "ar", MarketExperience>> = {
  ar: AR_BASE,
  en: EN_BASE,
  "en-GB": { ...EN_BASE, locale: "en-GB" },
  "ar-SA": arabicExperience(
    "ar-SA",
    [
      "قريبًا: الافتتاح الرسمي لـ GARHY TECH — ترقّبوا شيء مختلف",
      "جاري نكمّل إعداد المنصة وتجهيز التراخيص الرسمية قبل الإطلاق",
      "بيكون متاح شحن محلي ودولي حسب الدولة والطلب",
      "الدفع عند الاستلام بيظهر للطلبات والأسواق المؤهلة",
      "عروض افتتاح حصرية بنعلن عنها قبل الافتتاح مباشرة",
      "قاعدين نجهّز أقسام كثيرة لمنتجات محلية ودولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد حول العالم بأسعار تنافسية",
      "GARHY TECH داخلة المنافسة بقوة… هل من منافس؟ 😉",
    ],
    "نجهّز تجربة تسوق واسعة تجمع المحلي والدولي، مع شحن داخل السعودية وخارجها وخيارات دفع تتفعّل حسب أهلية الطلب.",
  ),
  "ar-AE": arabicExperience(
    "ar-AE",
    [
      "قريبًا: الافتتاح الرسمي لـ GARHY TECH — ترقبوا التجربة الجديدة",
      "جاري نجهّز المنصة والتراخيص الرسمية قبل الإطلاق",
      "بيتوفر شحن محلي ودولي حسب الدولة والطلب",
      "الدفع عند الاستلام بيتوفر للطلبات والأسواق المؤهلة",
      "عروض حصرية بنعلن عنها قبل الافتتاح مباشرة",
      "نجهّز تشكيلة واسعة من الأقسام للمنتجات المحلية والدولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد عالميًا بأسعار تنافسية",
      "GARHY TECH جاهزة للمنافسة… هل من منافس؟ 😉",
    ],
    "نجهّز تجربة تسوق عالمية تجمع المنتجات المحلية والدولية، مع شحن داخل الإمارات وخارجها وخيارات دفع حسب السوق.",
  ),
  "ar-OM": arabicExperience(
    "ar-OM",
    [
      "قريبًا: الافتتاح الرسمي لـ GARHY TECH — حياكم معنا من البداية",
      "جاري تجهيز المنصة واستكمال التراخيص الرسمية قبل الإطلاق",
      "بيكون متوفر شحن محلي ودولي حسب الدولة والطلب",
      "الدفع عند الاستلام بيكون متاح للطلبات والأسواق المؤهلة",
      "عروض حصرية بنعلن عنها قبل الافتتاح مباشرة",
      "نجهّز أقسام كثيرة للمنتجات المحلية والدولية في منصة واحدة",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد حول العالم بأسعار تنافسية",
      "GARHY TECH مستعدة للمنافسة… هل من منافس؟ 😉",
    ],
    "نجهّز تجربة تسوق تجمع المحلي والدولي، مع شحن داخل عُمان وخارجها وخيارات دفع تتحدد حسب السوق والطلب.",
  ),
  "ar-KW": arabicExperience(
    "ar-KW",
    [
      "قريبًا: الافتتاح الرسمي لـ GARHY TECH — ناطرينكم",
      "قاعدين نكمّل تجهيز المنصة والتراخيص الرسمية قبل الإطلاق",
      "راح يتوفر شحن محلي ودولي حسب الدولة والطلب",
      "الدفع عند الاستلام راح يكون متاح للطلبات والأسواق المؤهلة",
      "عروض افتتاح حصرية نعلن عنها قبل الافتتاح مباشرة",
      "نجهّز أقسام وايد للمنتجات المحلية والدولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد عالميًا بأسعار تنافسية",
      "GARHY TECH داخلة التحدي… هل من منافس؟ 😉",
    ],
    "قاعدين نجهّز تجربة تسوق كبيرة تجمع المحلي والدولي، مع شحن داخل الكويت وخارجها وخيارات دفع حسب أهلية الطلب.",
  ),
  "ar-QA": arabicExperience(
    "ar-QA",
    [
      "قريبًا: الافتتاح الرسمي لـ GARHY TECH — ترقبوا الجديد",
      "جاري استكمال تجهيز المنصة والتراخيص الرسمية قبل الإطلاق",
      "بيكون متاح شحن محلي ودولي حسب الدولة والطلب",
      "الدفع عند الاستلام بيكون متوفر للطلبات والأسواق المؤهلة",
      "عروض افتتاح حصرية بنعلن عنها قبل الافتتاح مباشرة",
      "نجهّز أقسام متنوعة للمنتجات المحلية والدولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد عالميًا بأسعار تنافسية",
      "GARHY TECH جاهزة للتحدي… هل من منافس؟ 😉",
    ],
    "نجهّز تجربة تسوق واسعة تجمع المحلي والدولي، مع شحن داخل قطر وخارجها وخيارات دفع حسب السوق والطلب.",
  ),
  "ar-BH": arabicExperience(
    "ar-BH",
    [
      "قريبًا: الافتتاح الرسمي لـ GARHY TECH — ترقبوا التجربة",
      "قاعدين نجهّز المنصة ونستكمل التراخيص الرسمية قبل الإطلاق",
      "بيكون عندنا شحن محلي ودولي حسب الدولة والطلب",
      "الدفع عند الاستلام بيتوفر للطلبات والأسواق المؤهلة",
      "عروض حصرية بنعلن عنها قبل الافتتاح مباشرة",
      "نجهّز أقسام كثيرة للمنتجات المحلية والدولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد عالميًا بأسعار تنافسية",
      "GARHY TECH جاهزة للمنافسة… هل من منافس؟ 😉",
    ],
    "نجهّز تجربة تسوق تجمع المحلي والدولي، مع شحن داخل البحرين وخارجها وخيارات دفع حسب أهلية السوق والطلب.",
  ),
  "ar-MA": arabicExperience(
    "ar-MA",
    [
      "قريبًا: الافتتاح الرسمي ديال GARHY TECH — ترقّبو الجديد",
      "خدامين على آخر إعدادات المنصة وتجهيز التراخيص الرسمية قبل الإطلاق",
      "غادي نوفروا الشحن المحلي والدولي حسب البلد والطلب",
      "الدفع عند الاستلام غادي يكون متاح فالأسواق والطلبات المؤهلة",
      "عروض حصرية غادي نعلنو عليها مباشرة قبل الافتتاح",
      "كنوجدوا أقسام كثيرة لمنتجات محلية ودولية فبلاصة وحدة",
      "قسم خاص لتصنيع الملابس للتجار ومكاتب الجملة والأفراد حول العالم بأثمنة تنافسية",
      "GARHY TECH واجدة للتحدي… واش كاين شي منافس؟ 😉",
    ],
    "كنوجدوا تجربة تسوق كتجمع المحلي والدولي، مع شحن داخل المغرب وخارجو وخيارات دفع كتتفعل حسب السوق والطلب.",
  ),
  "ar-DZ": arabicExperience(
    "ar-DZ",
    [
      "قريبًا: الافتتاح الرسمي تاع GARHY TECH — استناو الجديد",
      "رانا نكمّلوا إعداد المنصة وتجهيز التراخيص الرسمية قبل الإطلاق",
      "راح نوفروا شحن محلي ودولي حسب البلد والطلب",
      "الدفع عند الاستلام راح يكون متاح للأسواق والطلبات المؤهلة",
      "عروض حصرية راح نعلنو عليها قبل الافتتاح مباشرة",
      "رانا نوجدوا أقسام كثيرة لمنتجات محلية ودولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد حول العالم بأسعار تنافسية",
      "GARHY TECH داخلة للتحدي… كاين منافس؟ 😉",
    ],
    "رانا نوجدوا تجربة تسوق تجمع المحلي والدولي، مع شحن داخل الجزائر وخارجها وخيارات دفع حسب السوق والطلب.",
  ),
  "ar-TN": arabicExperience(
    "ar-TN",
    [
      "قريبًا: الافتتاح الرسمي متاع GARHY TECH — استناو الجديد",
      "قاعدين نكمّلوا إعداد المنصة وتجهيز التراخيص الرسمية قبل الإطلاق",
      "باش نوفروا شحن محلي ودولي حسب البلاد والطلب",
      "الدفع عند الاستلام باش يكون متاح للأسواق والطلبات المؤهلة",
      "عروض حصرية باش نعلنو عليها قبل الافتتاح مباشرة",
      "نحضّروا في أقسام كثيرة لمنتجات محلية ودولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد حول العالم بأسعار تنافسية",
      "GARHY TECH داخلة للمنافسة… فمّا منافس؟ 😉",
    ],
    "قاعدين نحضّروا تجربة تسوق تجمع المحلي والدولي، مع شحن داخل تونس وخارجها وخيارات دفع حسب السوق والطلب.",
  ),
  "ar-JO": arabicExperience(
    "ar-JO",
    [
      "قريبًا: الافتتاح الرسمي لـ GARHY TECH — استنّوا الجديد",
      "جاري نكمّل تجهيز المنصة والتراخيص الرسمية قبل الإطلاق",
      "رح نوفر شحن محلي ودولي حسب البلد والطلب",
      "الدفع عند الاستلام رح يكون متاح للأسواق والطلبات المؤهلة",
      "عروض حصرية رح نعلن عنها قبل الافتتاح مباشرة",
      "عم نجهّز أقسام كثيرة لمنتجات محلية ودولية",
      "قسم تصنيع ملابس للتجار ومكاتب الجملة والأفراد حول العالم بأسعار تنافسية",
      "GARHY TECH جاهزة للتحدي… مين المنافس؟ 😉",
    ],
    "عم نجهّز تجربة تسوق تجمع المحلي والدولي، مع شحن داخل الأردن وخارجه وخيارات دفع حسب السوق والطلب.",
  ),
  "de-DE": {
    ...EN_BASE,
    locale: "de-DE",
    searchPrefix: "Suche nach",
    searchTerms: [
      "iPhone und Smartphones",
      "Laptops und Computer",
      "TVs und Displays",
      "Gaming und PlayStation",
      "Audio und Zubehör",
      "Haushalts- und Küchengeräten",
      "Mode und Schuhen",
      "Parfüm und Beauty",
      "lokalen und internationalen Produkten",
      "Bekleidungsfertigung nach Auftrag",
    ],
    marqueeBadge: "BALD",
    marqueeMessages: [
      "Bald: der offizielle Start von GARHY TECH",
      "Plattformkonfiguration und offizielle Lizenzvorbereitungen laufen",
      "Lokaler und internationaler Versand wird je Markt und Bestellung vorbereitet",
      "Nachnahme wird für berechtigte Märkte und Bestellungen verfügbar sein",
      "Exklusive Eröffnungsangebote werden direkt vor dem Start angekündigt",
      "Ein breites Sortiment lokaler und internationaler Kategorien wird vorbereitet",
      "Geplant ist eine Bekleidungsfertigung für Händler, Großhandel und Privatkunden weltweit zu wettbewerbsfähigen Preisen",
      "GARHY TECH macht sich bereit… Konkurrenz in Sicht? 😉",
    ],
    hero: {
      eyebrow: "GARHY TECH · GT MARKETPLACE",
      title: "Eine Handelsplattform.",
      accent: "Lokal bis global.",
      subtitle:
        "Wir bereiten ein globales Einkaufserlebnis mit lokalen und internationalen Produkten, marktgerechtem Versand und flexiblen Zahlungsoptionen vor.",
      primary: "Plattform entdecken",
      secondary: "Kategorien ansehen",
      shipping: "Lokaler & internationaler Versand zum Start",
      payment: "Nachnahme für berechtigte Märkte",
    },
    universe: {
      eyebrow: "DIE GARHY TECH WELT",
      title: "Mehr Kategorien. Ein Erlebnis.",
      subtitle:
        "Geplante Kategorien zum Start. Reale Produkte und Preise erscheinen nur mit verifizierten Katalogdaten.",
      viewAll: "Katalog öffnen",
      labels: DE_LABELS,
      manufacturingBadge: "B2B + B2C",
    },
    capabilities: {
      eyebrow: "START-VORBEREITUNG",
      title: "Für Handel über Grenzen hinweg",
      subtitle: "Funktionen werden je Markt erst aktiviert, wenn Lizenzierung, Versand und Zahlung bereit sind.",
      shipping: { title: "Lokaler & internationaler Versand", body: "Versandoptionen werden anhand von Land, Adresse und Bestellung berechnet." },
      cod: { title: "Nachnahme", body: "Nachnahme erscheint nur bei berechtigtem Ziel, Auftrag und Versandweg." },
      offers: { title: "Exklusive Eröffnungsangebote", body: "Die Eröffnungsangebote werden unmittelbar vor dem offiziellen Start bekannt gegeben." },
      manufacturing: { title: "Globale Bekleidungsfertigung", body: "Für Händler, Großhandel und Privatkunden weltweit mit flexibler Produktion und wettbewerbsfähiger Auftragskalkulation." },
    },
  },
  "fr-FR": {
    ...EN_BASE,
    locale: "fr-FR",
    searchPrefix: "Recherchez",
    searchTerms: ["iPhone et smartphones", "ordinateurs portables", "TV et écrans", "gaming et PlayStation", "audio et accessoires", "électroménager", "mode et chaussures", "parfums et beauté", "produits locaux et internationaux", "fabrication de vêtements sur commande"],
    marqueeBadge: "BIENTÔT",
    marqueeMessages: [
      "Bientôt : lancement officiel de GARHY TECH",
      "La configuration de la plateforme et les préparatifs des licences officielles sont en cours",
      "La livraison locale et internationale est en préparation selon le marché et la commande",
      "Le paiement à la livraison sera proposé aux marchés et commandes éligibles",
      "Des offres de lancement exclusives seront annoncées juste avant l'ouverture",
      "Un large catalogue de catégories locales et internationales est en préparation",
      "Un service de fabrication textile pour commerçants, grossistes et particuliers dans le monde est prévu à des tarifs compétitifs",
      "GARHY TECH se prépare au défi… des concurrents ? 😉",
    ],
    hero: { eyebrow: "GARHY TECH · GT MARKETPLACE", title: "Une plateforme commerce.", accent: "Du local au mondial.", subtitle: "Nous préparons une expérience d'achat mondiale réunissant produits locaux et internationaux, livraison adaptée au marché et paiements flexibles.", primary: "Explorer la plateforme", secondary: "Voir les catégories", shipping: "Livraison locale & internationale au lancement", payment: "Paiement à la livraison si éligible" },
    universe: { eyebrow: "L'UNIVERS GARHY TECH", title: "Plus de catégories. Une seule expérience.", subtitle: "Carte des catégories prévues au lancement. Les vrais produits et prix n'apparaissent qu'avec des données catalogue vérifiées.", viewAll: "Voir le catalogue", labels: FR_LABELS, manufacturingBadge: "B2B + B2C" },
    capabilities: { eyebrow: "PRÉPARATIFS DE LANCEMENT", title: "Conçue pour le commerce sans frontières", subtitle: "Chaque capacité sera activée par marché uniquement lorsque licences, livraison et paiement seront prêts.", shipping: { title: "Livraison locale & internationale", body: "Les options seront calculées selon le pays, l'adresse et la commande." }, cod: { title: "Paiement à la livraison", body: "Il s'affichera uniquement pour les destinations, commandes et modes de livraison éligibles." }, offers: { title: "Offres de lancement exclusives", body: "Elles seront annoncées juste avant l'ouverture officielle." }, manufacturing: { title: "Fabrication textile mondiale", body: "Pour commerçants, grossistes et particuliers dans le monde, avec production flexible et tarification compétitive par commande." } },
  },
  "it-IT": {
    ...EN_BASE,
    locale: "it-IT",
    searchPrefix: "Cerca",
    searchTerms: ["iPhone e smartphone", "laptop e computer", "TV e display", "gaming e PlayStation", "audio e accessori", "elettrodomestici", "moda e calzature", "profumi e beauty", "prodotti locali e internazionali", "produzione abbigliamento su ordinazione"],
    marqueeBadge: "PROSSIMAMENTE",
    marqueeMessages: ["Prossimamente: lancio ufficiale di GARHY TECH", "Configurazione della piattaforma e preparazione delle licenze ufficiali in corso", "Spedizioni locali e internazionali in preparazione per mercato e ordine", "Il pagamento alla consegna sarà disponibile per mercati e ordini idonei", "Le offerte esclusive di apertura saranno annunciate subito prima del lancio", "Stiamo preparando un ampio catalogo di categorie locali e internazionali", "È previsto un servizio di produzione abbigliamento per commercianti, grossisti e privati in tutto il mondo a prezzi competitivi", "GARHY TECH si prepara alla sfida… concorrenti? 😉"],
    hero: { eyebrow: "GARHY TECH · GT MARKETPLACE", title: "Una piattaforma commerce.", accent: "Dal locale al globale.", subtitle: "Stiamo preparando un'esperienza di acquisto globale con prodotti locali e internazionali, spedizioni per mercato e pagamenti flessibili.", primary: "Esplora la piattaforma", secondary: "Scopri le categorie", shipping: "Spedizioni locali e internazionali al lancio", payment: "Pagamento alla consegna dove idoneo" },
    universe: { eyebrow: "L'UNIVERSO GARHY TECH", title: "Più categorie. Una sola esperienza.", subtitle: "Mappa delle categorie previste al lancio. Prodotti e prezzi reali appaiono solo con dati di catalogo verificati.", viewAll: "Apri il catalogo", labels: IT_LABELS, manufacturingBadge: "B2B + B2C" },
    capabilities: { eyebrow: "PREPARAZIONE AL LANCIO", title: "Pensata per il commercio oltre confine", subtitle: "Ogni funzione sarà attivata per mercato solo quando licenze, spedizione e pagamento saranno realmente pronti.", shipping: { title: "Spedizione locale & internazionale", body: "Le opzioni saranno calcolate in base a paese, indirizzo e ordine." }, cod: { title: "Pagamento alla consegna", body: "Comparirà solo per destinazioni, ordini e metodi di spedizione idonei." }, offers: { title: "Offerte di lancio esclusive", body: "Saranno annunciate immediatamente prima dell'apertura ufficiale." }, manufacturing: { title: "Produzione abbigliamento globale", body: "Per commercianti, grossisti e privati in tutto il mondo con produzione flessibile e prezzi competitivi per ordine." } },
  },
  "zh-CN": {
    ...EN_BASE,
    locale: "zh-CN",
    searchPrefix: "搜索",
    searchTerms: ["iPhone 和智能手机", "笔记本与电脑", "电视与显示器", "游戏与 PlayStation", "音频与配件", "家居与厨房电器", "服装与鞋履", "香水与美妆", "本地与国际商品", "服装定制生产"],
    marqueeBadge: "即将上线",
    marqueeMessages: ["GARHY TECH 即将正式上线", "平台配置与官方许可准备正在进行中", "本地及国际配送将按市场和订单逐步开放", "符合条件的市场和订单将支持货到付款", "开业专属优惠将在正式上线前公布", "我们正在准备丰富的本地与国际商品分类", "面向全球商家、批发机构和个人的服装定制生产服务正在筹备，按订单提供有竞争力的价格", "GARHY TECH 正在迎接挑战……有对手吗？😉"],
    hero: { eyebrow: "GARHY TECH · GT MARKETPLACE", title: "一个商业平台。", accent: "连接本地与全球。", subtitle: "我们正在打造汇集本地和国际商品的全球购物体验，并按市场提供配送和灵活支付选项。", primary: "探索平台", secondary: "浏览分类", shipping: "上线后支持本地与国际配送", payment: "符合条件的市场支持货到付款" },
    universe: { eyebrow: "GARHY TECH 商品世界", title: "更多分类，一站体验。", subtitle: "这是计划上线的分类版图；只有经过验证的目录数据可用时才展示真实商品和价格。", viewAll: "查看目录", labels: ZH_LABELS, manufacturingBadge: "B2B + B2C" },
    capabilities: { eyebrow: "上线准备", title: "为跨境商业而设计", subtitle: "每项能力仅在对应市场的许可、配送和支付真正准备好后启用。", shipping: { title: "本地与国际配送", body: "配送选项将根据国家、地址和订单计算。" }, cod: { title: "货到付款", body: "仅在目的地、订单和配送方式符合条件时显示。" }, offers: { title: "开业专属优惠", body: "将在正式开业前公布，不提前展示未经确认的折扣。" }, manufacturing: { title: "全球服装定制生产", body: "服务全球商家、批发机构与个人，提供灵活生产和按订单计算的竞争性价格。" } },
  },
  "ja-JP": {
    ...EN_BASE,
    locale: "ja-JP",
    searchPrefix: "検索",
    searchTerms: ["iPhone・スマートフォン", "ノートPC・パソコン", "テレビ・ディスプレイ", "ゲーム・PlayStation", "オーディオ・アクセサリー", "家電・キッチン用品", "ファッション・シューズ", "香水・ビューティー", "国内・海外商品", "受注アパレル製造"],
    marqueeBadge: "COMING SOON",
    marqueeMessages: ["GARHY TECH まもなく正式オープン", "プラットフォーム設定と正式ライセンスの準備を進めています", "国内・海外配送を市場と注文条件に合わせて準備中です", "対象市場・注文では代金引換を利用できる予定です", "オープン限定オファーは正式開始直前に発表します", "国内外の商品カテゴリーを幅広く準備しています", "世界の事業者・卸売・個人向け受注アパレル製造を競争力のある注文別価格で準備しています", "GARHY TECH、挑戦の準備はできています…ライバルは？😉"],
    hero: { eyebrow: "GARHY TECH · GT MARKETPLACE", title: "ひとつのコマース基盤。", accent: "ローカルから世界へ。", subtitle: "国内外の商品、地域に合わせた配送、柔軟な支払い方法を備えたグローバルなショッピング体験を準備しています。", primary: "プラットフォームを見る", secondary: "カテゴリーを見る", shipping: "開始時に国内・海外配送を予定", payment: "対象市場で代金引換を予定" },
    universe: { eyebrow: "GARHY TECH UNIVERSE", title: "もっと多くのカテゴリーを、ひとつの体験で。", subtitle: "正式開始に向けたカテゴリー構成です。実際の商品と価格は検証済みのカタログデータがある場合のみ表示します。", viewAll: "カタログを見る", labels: JA_LABELS, manufacturingBadge: "B2B + B2C" },
    capabilities: { eyebrow: "ローンチ準備", title: "越境コマースのための設計", subtitle: "各機能は、対象市場でライセンス・配送・決済の準備が整った場合のみ有効化します。", shipping: { title: "国内・海外配送", body: "国・住所・注文内容に応じて配送方法を計算します。" }, cod: { title: "代金引換", body: "対象となる配送先・注文・配送方法の場合のみ表示します。" }, offers: { title: "オープン限定オファー", body: "正式オープン直前に発表します。未確定の割引は事前表示しません。" }, manufacturing: { title: "グローバル受注アパレル製造", body: "世界の事業者・卸売・個人向けに、柔軟な生産と注文別の競争力ある価格を提供する計画です。" } },
  },
  "ms-MY": {
    ...EN_BASE,
    locale: "ms-MY",
    searchPrefix: "Cari",
    searchTerms: ["iPhone dan telefon pintar", "komputer riba dan komputer", "TV dan paparan", "permainan dan PlayStation", "audio dan aksesori", "perkakas rumah dan dapur", "fesyen dan kasut", "minyak wangi dan kecantikan", "produk tempatan dan antarabangsa", "pembuatan pakaian mengikut tempahan"],
    marqueeBadge: "AKAN DATANG",
    marqueeMessages: ["Akan datang: pelancaran rasmi GARHY TECH", "Konfigurasi platform dan persediaan lesen rasmi sedang berjalan", "Penghantaran tempatan dan antarabangsa sedang disediakan mengikut pasaran dan pesanan", "Bayaran semasa penghantaran akan tersedia untuk pasaran dan pesanan yang layak", "Tawaran pembukaan eksklusif akan diumumkan sejurus sebelum pelancaran", "Pelbagai kategori produk tempatan dan antarabangsa sedang disediakan", "Perkhidmatan pembuatan pakaian untuk peniaga, pejabat borong dan individu di seluruh dunia sedang dirancang pada harga pesanan yang kompetitif", "GARHY TECH bersedia untuk cabaran… ada pesaing? 😉"],
    hero: { eyebrow: "GARHY TECH · GT MARKETPLACE", title: "Satu platform dagangan.", accent: "Tempatan hingga global.", subtitle: "Kami sedang menyediakan pengalaman beli-belah global dengan produk tempatan dan antarabangsa, penghantaran mengikut pasaran dan pilihan pembayaran fleksibel.", primary: "Terokai platform", secondary: "Lihat kategori", shipping: "Penghantaran tempatan & antarabangsa ketika pelancaran", payment: "Bayaran semasa penghantaran untuk pasaran layak" },
    universe: { eyebrow: "DUNIA GARHY TECH", title: "Lebih banyak kategori. Satu pengalaman.", subtitle: "Peta kategori yang dirancang untuk pelancaran. Produk dan harga sebenar hanya muncul apabila data katalog yang disahkan tersedia.", viewAll: "Terokai katalog", labels: MS_LABELS, manufacturingBadge: "B2B + B2C" },
    capabilities: { eyebrow: "PERSEDIAAN PELANCARAN", title: "Dibina untuk dagangan merentas sempadan", subtitle: "Setiap keupayaan hanya diaktifkan apabila lesen, penghantaran dan pembayaran bagi pasaran tersebut benar-benar tersedia.", shipping: { title: "Penghantaran tempatan & antarabangsa", body: "Pilihan penghantaran akan dikira mengikut negara, alamat dan pesanan." }, cod: { title: "Bayaran semasa penghantaran", body: "Ia hanya muncul untuk destinasi, pesanan dan kaedah penghantaran yang layak." }, offers: { title: "Tawaran pembukaan eksklusif", body: "Akan diumumkan sejurus sebelum pelancaran rasmi tanpa memaparkan diskaun yang belum disahkan." }, manufacturing: { title: "Pembuatan pakaian global", body: "Untuk peniaga, pejabat borong dan individu di seluruh dunia dengan pengeluaran fleksibel dan harga kompetitif mengikut pesanan." } },
  },
};

export function getMarketExperience(locale?: string | null): MarketExperience {
  if (!locale) return EN_BASE;
  return experiences[locale as MarketLocale] ?? (locale.startsWith("ar") ? AR_BASE : EN_BASE);
}
