type ProductUi = {
  bestSeller: string;
  trending: string;
  new: string;
  limited: string;
  quickView: string;
  add: string;
  reviews: string;
  freeShipping: string;
  fastDelivery: string;
  addToCart: string;
  wishlist: string;
  noReviewsYet: string;
  productNotFound: string;
  productNotFoundDescription: string;
  browseCatalog: string;
  description: string;
  noDescription: string;
  noProductReviews: string;
  averageRating: string;
  returns14: string;
  authentic: string;
};

type CartUi = {
  title: string;
  empty: string;
  emptyHint: string;
  startShopping: string;
  freeShippingUnlocked: string;
  addForFreeShipping: string;
  couponCode: string;
  apply: string;
  invalidCode: string;
  subtotal: string;
  discount: string;
  shipping: string;
  free: string;
  atCheckout: string;
  total: string;
  checkout: string;
  secureCheckout: string;
  shippingTo: string;
  remove: string;
  decrease: string;
  increase: string;
};

type CheckoutUi = {
  stepAddress: string;
  stepShipping: string;
  stepPayment: string;
  stepReview: string;
  cartMissing: string;
  noShippingMethod: string;
  unsafePaymentRedirect: string;
  emptyDescription: string;
  browseShop: string;
  billingShippingAddress: string;
  addressHelp: string;
  email: string;
  fullName: string;
  phone: string;
  postalCode: string;
  address: string;
  city: string;
  stateProvince: string;
  shippingMethod: string;
  shippingRatesHelp: string;
  noShippingRate: string;
  noShippingRequired: string;
  paymentMethod: string;
  paymentHelp: string;
  gatewayAdapterRequired: string;
  noEligibleGateway: string;
  noCardStorage: string;
  reviewOrder: string;
  notRequired: string;
  back: string;
  calculateShipping: string;
  continueToPayment: string;
  placeOrder: string;
  wooSummary: string;
  items: string;
  pricingStockWoo: string;
  cartTokenSession: string;
  orderCreated: string;
  orderNumber: string;
  status: string;
  returnHome: string;
};

type GeneralUi = {
  platformFoundations: string;
  wordpressManaged: string;
  wooCommerceCommerce: string;
  mobileFirst: string;
  localizedExperience: string;
  interfaceLanguage: string;
  oneStorefront: string;
};

export type MarketUiCopy = {
  product: ProductUi;
  cart: CartUi;
  checkout: CheckoutUi;
  general: GeneralUi;
};

const EN: MarketUiCopy = {
  product: {
    bestSeller: "Best seller",
    trending: "Trending",
    new: "New",
    limited: "Limited",
    quickView: "Quick view",
    add: "Add",
    reviews: "reviews",
    freeShipping: "Free shipping",
    fastDelivery: "Fast delivery",
    addToCart: "Add to BOXY",
    wishlist: "Wishlist",
    noReviewsYet: "No reviews yet",
    productNotFound: "Product not found",
    productNotFoundDescription:
      "This product is unavailable or has been removed. Browse the catalog to discover other products.",
    browseCatalog: "Browse catalog",
    description: "Description",
    noDescription: "No description available yet.",
    noProductReviews: "This product has no reviews yet.",
    averageRating: "Average rating {rating} / 5 from {count} reviews.",
    returns14: "14-day returns",
    authentic: "Authentic",
  },
  cart: {
    title: "BOXY",
    empty: "BOXY is empty",
    emptyHint: "Choose your products and BOXY will keep them ready for checkout.",
    startShopping: "Start shopping",
    freeShippingUnlocked: "Free shipping unlocked",
    addForFreeShipping: "Add {amount} for free shipping",
    couponCode: "Coupon code",
    apply: "Apply",
    invalidCode: "Invalid code",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    free: "Free",
    atCheckout: "At checkout",
    total: "Total",
    checkout: "Checkout",
    secureCheckout: "Secure checkout",
    shippingTo: "Shipping to {country}",
    remove: "Remove",
    decrease: "Decrease",
    increase: "Increase",
  },
  checkout: {
    stepAddress: "Address",
    stepShipping: "Shipping",
    stepPayment: "Payment",
    stepReview: "Review",
    cartMissing: "The cart session is missing. Refresh the page and try again.",
    noShippingMethod:
      "No shipping method is available for this address. Check the address or HΛW¥Λ × GΛRH¥ TΞCH shipping zones.",
    unsafePaymentRedirect:
      "HΛW¥Λ × GΛRH¥ TΞCH created the order, but the payment redirect URL is invalid or unsafe.",
    emptyDescription: "Add products to your cart before checking out.",
    browseShop: "Browse the shop",
    billingShippingAddress: "Billing & shipping address",
    addressHelp: "HΛW¥Λ × GΛRH¥ TΞCH will use this address to calculate eligible shipping rates.",
    email: "Email",
    fullName: "Full name",
    phone: "Phone",
    postalCode: "Postal code",
    address: "Address",
    city: "City",
    stateProvince: "State / province",
    shippingMethod: "Shipping method",
    shippingRatesHelp: "These rates are calculated directly from your HΛW¥Λ × GΛRH¥ TΞCH shipping zones.",
    noShippingRate: "HΛW¥Λ × GΛRH¥ TΞCH returned no shipping rate for this address.",
    noShippingRequired: "This order does not require shipping.",
    paymentMethod: "Payment method",
    paymentHelp: "Only gateways enabled and eligible for this HΛW¥Λ × GΛRH¥ TΞCH cart are shown.",
    gatewayAdapterRequired: "Gateway adapter required",
    noEligibleGateway:
      "No eligible payment gateway is available. Enable one in HΛW¥Λ × GΛRH¥ TΞCH or complete the adapter for the current gateway.",
    noCardStorage: "HΛW¥Λ × GΛRH¥ TΞCH does not store payment card data.",
    reviewOrder: "Review order",
    notRequired: "Not required",
    back: "Back",
    calculateShipping: "Calculate shipping",
    continueToPayment: "Continue to payment",
    placeOrder: "Place order",
    wooSummary: "HΛW¥Λ × GΛRH¥ TΞCH summary",
    items: "Items",
    pricingStockWoo: "Pricing and stock from HΛW¥Λ × GΛRH¥ TΞCH",
    cartTokenSession: "Cart session via Cart-Token",
    orderCreated: "Order created",
    orderNumber: "Order number",
    status: "Status",
    returnHome: "Return home",
  },
  general: {
    platformFoundations: "Platform foundations",
    wordpressManaged: "HΛW¥Λ × GΛRH¥ TΞCH managed",
    wooCommerceCommerce: "HΛW¥Λ × GΛRH¥ TΞCH commerce",
    mobileFirst: "Mobile-first experience",
    localizedExperience: "Localized market experience",
    interfaceLanguage: "Interface language",
    oneStorefront: "One storefront · GARHY Native Commerce",
  },
};

const AR: MarketUiCopy = {
  product: {
    bestSeller: "الأكثر مبيعًا",
    trending: "الرائج",
    new: "جديد",
    limited: "محدود",
    quickView: "معاينة",
    add: "أضف",
    reviews: "تقييم",
    freeShipping: "شحن مجاني",
    fastDelivery: "توصيل سريع",
    addToCart: "أضف إلى BOXY",
    wishlist: "المفضلة",
    noReviewsYet: "لا توجد تقييمات بعد",
    productNotFound: "المنتج غير موجود",
    productNotFoundDescription:
      "هذا المنتج غير متوفر أو تمت إزالته. تصفّح الكتالوج لاكتشاف منتجات أخرى.",
    browseCatalog: "تصفّح الكتالوج",
    description: "الوصف",
    noDescription: "لا يوجد وصف لهذا المنتج بعد.",
    noProductReviews: "لا توجد تقييمات لهذا المنتج بعد.",
    averageRating: "متوسط التقييم {rating} / 5 من {count} تقييم.",
    returns14: "إرجاع ١٤ يوم",
    authentic: "أصلي",
  },
  cart: {
    title: "BOXY — الصندوق",
    empty: "الصندوق فارغ",
    emptyHint: "اختر منتجاتك وسيحتفظ بها BOXY جاهزة لإتمام الطلب.",
    startShopping: "ابدأ التسوق",
    freeShippingUnlocked: "تم تفعيل الشحن المجاني",
    addForFreeShipping: "يتبقى {amount} للوصول إلى الشحن المجاني",
    couponCode: "أدخل رمز الخصم",
    apply: "تطبيق",
    invalidCode: "رمز غير صالح",
    subtotal: "المجموع الفرعي",
    discount: "الخصم",
    shipping: "الشحن",
    free: "مجاني",
    atCheckout: "يحدد عند الدفع",
    total: "الإجمالي",
    checkout: "إتمام الطلب",
    secureCheckout: "دفع آمن",
    shippingTo: "الشحن إلى {country}",
    remove: "إزالة",
    decrease: "تقليل الكمية",
    increase: "زيادة الكمية",
  },
  checkout: {
    stepAddress: "العنوان",
    stepShipping: "الشحن",
    stepPayment: "الدفع",
    stepReview: "المراجعة",
    cartMissing: "تعذر العثور على جلسة السلة. حدّث الصفحة وحاول مرة أخرى.",
    noShippingMethod:
      "لا توجد طريقة شحن متاحة لهذا العنوان حاليًا. تحقق من العنوان أو مناطق الشحن في HΛW¥Λ × GΛRH¥ TΞCH.",
    unsafePaymentRedirect: "أنشأ HΛW¥Λ × GΛRH¥ TΞCH الطلب لكن رابط تحويل الدفع غير آمن أو غير صالح.",
    emptyDescription: "أضف منتجات إلى السلة قبل المتابعة للدفع.",
    browseShop: "تصفح المتجر",
    billingShippingAddress: "عنوان الفوترة والشحن",
    addressHelp: "سيستخدم HΛW¥Λ × GΛRH¥ TΞCH هذا العنوان لحساب الشحن المتاح.",
    email: "البريد الإلكتروني",
    fullName: "الاسم الكامل",
    phone: "رقم الهاتف",
    postalCode: "الرمز البريدي",
    address: "العنوان",
    city: "المدينة",
    stateProvince: "المحافظة / الولاية",
    shippingMethod: "طريقة الشحن",
    shippingRatesHelp: "الأسعار أدناه محسوبة مباشرة من مناطق الشحن في HΛW¥Λ × GΛRH¥ TΞCH.",
    noShippingRate: "لم يرجع HΛW¥Λ × GΛRH¥ TΞCH أي سعر شحن لهذا العنوان.",
    noShippingRequired: "هذا الطلب لا يحتاج إلى شحن.",
    paymentMethod: "طريقة الدفع",
    paymentHelp: "نعرض فقط البوابات المفعلة والمتاحة لهذه السلة في HΛW¥Λ × GΛRH¥ TΞCH.",
    gatewayAdapterRequired: "يتطلب تكامل بوابة",
    noEligibleGateway:
      "لا توجد بوابة دفع مؤهلة حاليًا. فعّل بوابة دفع في HΛW¥Λ × GΛRH¥ TΞCH أو أكمل تكامل البوابة الحالية.",
    noCardStorage: "لا يتم تخزين بيانات بطاقات الدفع داخل HΛW¥Λ × GΛRH¥ TΞCH.",
    reviewOrder: "مراجعة الطلب",
    notRequired: "غير مطلوب",
    back: "السابق",
    calculateShipping: "احسب الشحن",
    continueToPayment: "متابعة للدفع",
    placeOrder: "تأكيد الطلب",
    wooSummary: "ملخص HΛW¥Λ × GΛRH¥ TΞCH",
    items: "المنتجات",
    pricingStockWoo: "الأسعار والمخزون من HΛW¥Λ × GΛRH¥ TΞCH",
    cartTokenSession: "جلسة سلة عبر Cart-Token",
    orderCreated: "تم إنشاء الطلب",
    orderNumber: "رقم الطلب",
    status: "الحالة",
    returnHome: "العودة للرئيسية",
  },
  general: {
    platformFoundations: "مزايا المنصة",
    wordpressManaged: "إدارة عبر HΛW¥Λ × GΛRH¥ TΞCH",
    wooCommerceCommerce: "تجارة عبر HΛW¥Λ × GΛRH¥ TΞCH",
    mobileFirst: "تجربة مهيأة للجوال",
    localizedExperience: "تجربة محلية حسب السوق",
    interfaceLanguage: "لغة الواجهة",
    oneStorefront: "واجهة واحدة · GARHY Native Commerce",
  },
};

const DE: MarketUiCopy = {
  product: {
    bestSeller: "Bestseller",
    trending: "Im Trend",
    new: "Neu",
    limited: "Limitiert",
    quickView: "Schnellansicht",
    add: "Hinzufügen",
    reviews: "Bewertungen",
    freeShipping: "Kostenloser Versand",
    fastDelivery: "Schnelle Lieferung",
    addToCart: "In den Warenkorb",
    wishlist: "Wunschliste",
    noReviewsYet: "Noch keine Bewertungen",
    productNotFound: "Produkt nicht gefunden",
    productNotFoundDescription:
      "Dieses Produkt ist nicht verfügbar oder wurde entfernt. Entdecke weitere Produkte im Katalog.",
    browseCatalog: "Katalog ansehen",
    description: "Beschreibung",
    noDescription: "Noch keine Beschreibung verfügbar.",
    noProductReviews: "Für dieses Produkt gibt es noch keine Bewertungen.",
    averageRating: "Durchschnitt {rating} / 5 aus {count} Bewertungen.",
    returns14: "14 Tage Rückgabe",
    authentic: "Original",
  },
  cart: {
    title: "Dein Warenkorb",
    empty: "Dein Warenkorb ist leer",
    emptyHint: "Entdecke Produkte und füge deine Favoriten hinzu.",
    startShopping: "Einkaufen",
    freeShippingUnlocked: "Kostenloser Versand aktiviert",
    addForFreeShipping: "Noch {amount} bis zum kostenlosen Versand",
    couponCode: "Gutscheincode",
    apply: "Anwenden",
    invalidCode: "Ungültiger Code",
    subtotal: "Zwischensumme",
    discount: "Rabatt",
    shipping: "Versand",
    free: "Kostenlos",
    atCheckout: "An der Kasse",
    total: "Gesamt",
    checkout: "Zur Kasse",
    secureCheckout: "Sicher bezahlen",
    shippingTo: "Versand nach {country}",
    remove: "Entfernen",
    decrease: "Menge verringern",
    increase: "Menge erhöhen",
  },
  checkout: {
    stepAddress: "Adresse",
    stepShipping: "Versand",
    stepPayment: "Zahlung",
    stepReview: "Prüfen",
    cartMissing: "Die Warenkorb-Sitzung fehlt. Lade die Seite neu und versuche es erneut.",
    noShippingMethod: "Für diese Adresse ist derzeit keine Versandart verfügbar.",
    unsafePaymentRedirect:
      "Die Bestellung wurde erstellt, aber die Zahlungsweiterleitung ist ungültig oder unsicher.",
    emptyDescription: "Lege Produkte in den Warenkorb, bevor du zur Kasse gehst.",
    browseShop: "Shop ansehen",
    billingShippingAddress: "Rechnungs- & Lieferadresse",
    addressHelp: "HΛW¥Λ × GΛRH¥ TΞCH verwendet diese Adresse zur Berechnung verfügbarer Versandarten.",
    email: "E-Mail",
    fullName: "Vollständiger Name",
    phone: "Telefon",
    postalCode: "Postleitzahl",
    address: "Adresse",
    city: "Ort",
    stateProvince: "Bundesland / Region",
    shippingMethod: "Versandart",
    shippingRatesHelp: "Diese Preise werden direkt aus den HΛW¥Λ × GΛRH¥ TΞCH-Versandzonen berechnet.",
    noShippingRate: "HΛW¥Λ × GΛRH¥ TΞCH hat für diese Adresse keinen Versandpreis zurückgegeben.",
    noShippingRequired: "Diese Bestellung benötigt keinen Versand.",
    paymentMethod: "Zahlungsart",
    paymentHelp:
      "Es werden nur für diesen Warenkorb aktivierte und zulässige HΛW¥Λ × GΛRH¥ TΞCH-Zahlungsarten angezeigt.",
    gatewayAdapterRequired: "Gateway-Integration erforderlich",
    noEligibleGateway: "Derzeit ist keine geeignete Zahlungsart verfügbar.",
    noCardStorage: "HΛW¥Λ × GΛRH¥ TΞCH speichert keine Kartendaten.",
    reviewOrder: "Bestellung prüfen",
    notRequired: "Nicht erforderlich",
    back: "Zurück",
    calculateShipping: "Versand berechnen",
    continueToPayment: "Weiter zur Zahlung",
    placeOrder: "Bestellung aufgeben",
    wooSummary: "HΛW¥Λ × GΛRH¥ TΞCH-Zusammenfassung",
    items: "Artikel",
    pricingStockWoo: "Preise und Bestand aus HΛW¥Λ × GΛRH¥ TΞCH",
    cartTokenSession: "Warenkorb-Sitzung über Cart-Token",
    orderCreated: "Bestellung erstellt",
    orderNumber: "Bestellnummer",
    status: "Status",
    returnHome: "Zur Startseite",
  },
  general: {
    platformFoundations: "Plattform-Grundlagen",
    wordpressManaged: "Verwaltung mit HΛW¥Λ × GΛRH¥ TΞCH",
    wooCommerceCommerce: "Commerce mit HΛW¥Λ × GΛRH¥ TΞCH",
    mobileFirst: "Mobile-First-Erlebnis",
    localizedExperience: "Lokalisierte Markterfahrung",
    interfaceLanguage: "Sprache der Oberfläche",
    oneStorefront: "Ein Storefront · GARHY Native Commerce",
  },
};

const FR: MarketUiCopy = {
  product: {
    bestSeller: "Meilleure vente",
    trending: "Tendance",
    new: "Nouveau",
    limited: "Limité",
    quickView: "Aperçu",
    add: "Ajouter",
    reviews: "avis",
    freeShipping: "Livraison gratuite",
    fastDelivery: "Livraison rapide",
    addToCart: "Ajouter au panier",
    wishlist: "Favoris",
    noReviewsYet: "Aucun avis pour le moment",
    productNotFound: "Produit introuvable",
    productNotFoundDescription:
      "Ce produit est indisponible ou a été retiré. Parcourez le catalogue pour découvrir d'autres produits.",
    browseCatalog: "Voir le catalogue",
    description: "Description",
    noDescription: "Aucune description disponible pour le moment.",
    noProductReviews: "Ce produit n'a pas encore d'avis.",
    averageRating: "Note moyenne {rating} / 5 sur {count} avis.",
    returns14: "Retours sous 14 jours",
    authentic: "Authentique",
  },
  cart: {
    title: "Votre panier",
    empty: "Votre panier est vide",
    emptyHint: "Découvrez les produits et ajoutez vos favoris.",
    startShopping: "Commencer les achats",
    freeShippingUnlocked: "Livraison gratuite activée",
    addForFreeShipping: "Ajoutez {amount} pour la livraison gratuite",
    couponCode: "Code promo",
    apply: "Appliquer",
    invalidCode: "Code invalide",
    subtotal: "Sous-total",
    discount: "Remise",
    shipping: "Livraison",
    free: "Gratuite",
    atCheckout: "À la commande",
    total: "Total",
    checkout: "Commander",
    secureCheckout: "Paiement sécurisé",
    shippingTo: "Livraison vers {country}",
    remove: "Supprimer",
    decrease: "Réduire la quantité",
    increase: "Augmenter la quantité",
  },
  checkout: {
    stepAddress: "Adresse",
    stepShipping: "Livraison",
    stepPayment: "Paiement",
    stepReview: "Vérification",
    cartMissing: "La session du panier est introuvable. Actualisez la page et réessayez.",
    noShippingMethod: "Aucun mode de livraison n'est disponible pour cette adresse.",
    unsafePaymentRedirect:
      "La commande a été créée, mais la redirection de paiement est invalide ou non sécurisée.",
    emptyDescription: "Ajoutez des produits au panier avant de passer commande.",
    browseShop: "Voir la boutique",
    billingShippingAddress: "Adresse de facturation et de livraison",
    addressHelp:
      "HΛW¥Λ × GΛRH¥ TΞCH utilisera cette adresse pour calculer les modes de livraison éligibles.",
    email: "E-mail",
    fullName: "Nom complet",
    phone: "Téléphone",
    postalCode: "Code postal",
    address: "Adresse",
    city: "Ville",
    stateProvince: "Région / province",
    shippingMethod: "Mode de livraison",
    shippingRatesHelp:
      "Ces tarifs sont calculés directement à partir des zones de livraison HΛW¥Λ × GΛRH¥ TΞCH.",
    noShippingRate: "HΛW¥Λ × GΛRH¥ TΞCH n'a renvoyé aucun tarif de livraison pour cette adresse.",
    noShippingRequired: "Cette commande ne nécessite pas de livraison.",
    paymentMethod: "Mode de paiement",
    paymentHelp:
      "Seules les passerelles HΛW¥Λ × GΛRH¥ TΞCH activées et éligibles pour ce panier sont affichées.",
    gatewayAdapterRequired: "Intégration de passerelle requise",
    noEligibleGateway: "Aucune passerelle de paiement éligible n'est disponible actuellement.",
    noCardStorage: "HΛW¥Λ × GΛRH¥ TΞCH ne stocke pas les données de carte bancaire.",
    reviewOrder: "Vérifier la commande",
    notRequired: "Non requis",
    back: "Retour",
    calculateShipping: "Calculer la livraison",
    continueToPayment: "Continuer vers le paiement",
    placeOrder: "Confirmer la commande",
    wooSummary: "Récapitulatif HΛW¥Λ × GΛRH¥ TΞCH",
    items: "Articles",
    pricingStockWoo: "Prix et stock depuis HΛW¥Λ × GΛRH¥ TΞCH",
    cartTokenSession: "Session panier via Cart-Token",
    orderCreated: "Commande créée",
    orderNumber: "Numéro de commande",
    status: "Statut",
    returnHome: "Retour à l'accueil",
  },
  general: {
    platformFoundations: "Fondations de la plateforme",
    wordpressManaged: "Gestion via HΛW¥Λ × GΛRH¥ TΞCH",
    wooCommerceCommerce: "Commerce via HΛW¥Λ × GΛRH¥ TΞCH",
    mobileFirst: "Expérience mobile-first",
    localizedExperience: "Expérience localisée par marché",
    interfaceLanguage: "Langue de l'interface",
    oneStorefront: "Une vitrine · GARHY Native Commerce",
  },
};

const IT: MarketUiCopy = {
  product: {
    bestSeller: "Più venduto",
    trending: "Di tendenza",
    new: "Nuovo",
    limited: "Limitato",
    quickView: "Anteprima",
    add: "Aggiungi",
    reviews: "recensioni",
    freeShipping: "Spedizione gratuita",
    fastDelivery: "Consegna rapida",
    addToCart: "Aggiungi al carrello",
    wishlist: "Preferiti",
    noReviewsYet: "Nessuna recensione",
    productNotFound: "Prodotto non trovato",
    productNotFoundDescription:
      "Questo prodotto non è disponibile o è stato rimosso. Esplora il catalogo per altri prodotti.",
    browseCatalog: "Esplora catalogo",
    description: "Descrizione",
    noDescription: "Nessuna descrizione disponibile.",
    noProductReviews: "Questo prodotto non ha ancora recensioni.",
    averageRating: "Valutazione media {rating} / 5 su {count} recensioni.",
    returns14: "Reso entro 14 giorni",
    authentic: "Autentico",
  },
  cart: {
    title: "Il tuo carrello",
    empty: "Il carrello è vuoto",
    emptyHint: "Scopri i prodotti e aggiungi i tuoi preferiti.",
    startShopping: "Inizia lo shopping",
    freeShippingUnlocked: "Spedizione gratuita attivata",
    addForFreeShipping: "Aggiungi {amount} per la spedizione gratuita",
    couponCode: "Codice coupon",
    apply: "Applica",
    invalidCode: "Codice non valido",
    subtotal: "Subtotale",
    discount: "Sconto",
    shipping: "Spedizione",
    free: "Gratuita",
    atCheckout: "Al checkout",
    total: "Totale",
    checkout: "Checkout",
    secureCheckout: "Pagamento sicuro",
    shippingTo: "Spedizione verso {country}",
    remove: "Rimuovi",
    decrease: "Riduci quantità",
    increase: "Aumenta quantità",
  },
  checkout: {
    stepAddress: "Indirizzo",
    stepShipping: "Spedizione",
    stepPayment: "Pagamento",
    stepReview: "Riepilogo",
    cartMissing: "La sessione del carrello non è disponibile. Aggiorna la pagina e riprova.",
    noShippingMethod: "Nessun metodo di spedizione è disponibile per questo indirizzo.",
    unsafePaymentRedirect:
      "L'ordine è stato creato, ma il reindirizzamento di pagamento non è valido o sicuro.",
    emptyDescription: "Aggiungi prodotti al carrello prima del checkout.",
    browseShop: "Esplora il negozio",
    billingShippingAddress: "Indirizzo di fatturazione e spedizione",
    addressHelp: "HΛW¥Λ × GΛRH¥ TΞCH userà questo indirizzo per calcolare le spedizioni disponibili.",
    email: "E-mail",
    fullName: "Nome completo",
    phone: "Telefono",
    postalCode: "CAP",
    address: "Indirizzo",
    city: "Città",
    stateProvince: "Regione / provincia",
    shippingMethod: "Metodo di spedizione",
    shippingRatesHelp:
      "Le tariffe sono calcolate direttamente dalle zone di spedizione HΛW¥Λ × GΛRH¥ TΞCH.",
    noShippingRate: "HΛW¥Λ × GΛRH¥ TΞCH non ha restituito tariffe di spedizione per questo indirizzo.",
    noShippingRequired: "Questo ordine non richiede spedizione.",
    paymentMethod: "Metodo di pagamento",
    paymentHelp: "Mostriamo solo i gateway HΛW¥Λ × GΛRH¥ TΞCH attivi e idonei per questo carrello.",
    gatewayAdapterRequired: "Integrazione gateway richiesta",
    noEligibleGateway: "Nessun gateway di pagamento idoneo è disponibile al momento.",
    noCardStorage: "HΛW¥Λ × GΛRH¥ TΞCH non memorizza i dati delle carte di pagamento.",
    reviewOrder: "Rivedi ordine",
    notRequired: "Non richiesto",
    back: "Indietro",
    calculateShipping: "Calcola spedizione",
    continueToPayment: "Continua al pagamento",
    placeOrder: "Conferma ordine",
    wooSummary: "Riepilogo HΛW¥Λ × GΛRH¥ TΞCH",
    items: "Articoli",
    pricingStockWoo: "Prezzi e stock da HΛW¥Λ × GΛRH¥ TΞCH",
    cartTokenSession: "Sessione carrello tramite Cart-Token",
    orderCreated: "Ordine creato",
    orderNumber: "Numero ordine",
    status: "Stato",
    returnHome: "Torna alla home",
  },
  general: {
    platformFoundations: "Fondamenta della piattaforma",
    wordpressManaged: "Gestione HΛW¥Λ × GΛRH¥ TΞCH",
    wooCommerceCommerce: "Commerce HΛW¥Λ × GΛRH¥ TΞCH",
    mobileFirst: "Esperienza mobile-first",
    localizedExperience: "Esperienza localizzata per mercato",
    interfaceLanguage: "Lingua dell'interfaccia",
    oneStorefront: "Una vetrina · GARHY Native Commerce",
  },
};

const ZH: MarketUiCopy = {
  product: {
    bestSeller: "热销",
    trending: "热门",
    new: "新品",
    limited: "限量",
    quickView: "快速查看",
    add: "加入",
    reviews: "评价",
    freeShipping: "免运费",
    fastDelivery: "快速配送",
    addToCart: "加入购物车",
    wishlist: "心愿单",
    noReviewsYet: "暂无评价",
    productNotFound: "未找到商品",
    productNotFoundDescription: "该商品不可用或已下架。请浏览目录发现其他商品。",
    browseCatalog: "浏览目录",
    description: "商品描述",
    noDescription: "暂无商品描述。",
    noProductReviews: "该商品暂无评价。",
    averageRating: "平均评分 {rating} / 5，共 {count} 条评价。",
    returns14: "14天退货",
    authentic: "正品",
  },
  cart: {
    title: "购物车",
    empty: "购物车是空的",
    emptyHint: "发现喜欢的商品并加入购物车。",
    startShopping: "开始购物",
    freeShippingUnlocked: "已满足免运费条件",
    addForFreeShipping: "再购 {amount} 即可免运费",
    couponCode: "优惠码",
    apply: "使用",
    invalidCode: "无效代码",
    subtotal: "小计",
    discount: "优惠",
    shipping: "配送",
    free: "免费",
    atCheckout: "结算时确认",
    total: "总计",
    checkout: "去结算",
    secureCheckout: "安全结算",
    shippingTo: "配送至 {country}",
    remove: "删除",
    decrease: "减少数量",
    increase: "增加数量",
  },
  checkout: {
    stepAddress: "地址",
    stepShipping: "配送",
    stepPayment: "支付",
    stepReview: "确认",
    cartMissing: "购物车会话缺失，请刷新页面后重试。",
    noShippingMethod: "该地址当前没有可用的配送方式。",
    unsafePaymentRedirect: "订单已创建，但支付跳转地址无效或不安全。",
    emptyDescription: "请先将商品加入购物车再结算。",
    browseShop: "浏览商城",
    billingShippingAddress: "账单与收货地址",
    addressHelp: "HΛW¥Λ × GΛRH¥ TΞCH 将使用此地址计算可用配送方式。",
    email: "电子邮箱",
    fullName: "姓名",
    phone: "手机号码",
    postalCode: "邮政编码",
    address: "地址",
    city: "城市",
    stateProvince: "省 / 地区",
    shippingMethod: "配送方式",
    shippingRatesHelp: "以下价格直接由 HΛW¥Λ × GΛRH¥ TΞCH 配送区域计算。",
    noShippingRate: "HΛW¥Λ × GΛRH¥ TΞCH 未返回该地址的配送价格。",
    noShippingRequired: "该订单无需配送。",
    paymentMethod: "支付方式",
    paymentHelp: "仅显示此 HΛW¥Λ × GΛRH¥ TΞCH 购物车已启用且符合条件的支付方式。",
    gatewayAdapterRequired: "需要支付网关集成",
    noEligibleGateway: "当前没有符合条件的支付网关。",
    noCardStorage: "HΛW¥Λ × GΛRH¥ TΞCH 不存储银行卡数据。",
    reviewOrder: "确认订单",
    notRequired: "无需",
    back: "返回",
    calculateShipping: "计算配送",
    continueToPayment: "继续支付",
    placeOrder: "提交订单",
    wooSummary: "HΛW¥Λ × GΛRH¥ TΞCH 订单摘要",
    items: "商品",
    pricingStockWoo: "价格与库存来自 HΛW¥Λ × GΛRH¥ TΞCH",
    cartTokenSession: "购物车会话使用 Cart-Token",
    orderCreated: "订单已创建",
    orderNumber: "订单号",
    status: "状态",
    returnHome: "返回首页",
  },
  general: {
    platformFoundations: "平台基础能力",
    wordpressManaged: "HΛW¥Λ × GΛRH¥ TΞCH 管理",
    wooCommerceCommerce: "HΛW¥Λ × GΛRH¥ TΞCH 商务",
    mobileFirst: "移动优先体验",
    localizedExperience: "本地化市场体验",
    interfaceLanguage: "界面语言",
    oneStorefront: "统一商城 · GARHY Native Commerce",
  },
};

const JA: MarketUiCopy = {
  product: {
    bestSeller: "ベストセラー",
    trending: "人気",
    new: "新着",
    limited: "限定",
    quickView: "クイックビュー",
    add: "追加",
    reviews: "レビュー",
    freeShipping: "送料無料",
    fastDelivery: "スピード配送",
    addToCart: "カートに追加",
    wishlist: "お気に入り",
    noReviewsYet: "まだレビューはありません",
    productNotFound: "商品が見つかりません",
    productNotFoundDescription:
      "この商品は利用できないか削除されています。カタログから他の商品をご覧ください。",
    browseCatalog: "カタログを見る",
    description: "商品説明",
    noDescription: "商品説明はまだありません。",
    noProductReviews: "この商品にはまだレビューがありません。",
    averageRating: "平均評価 {rating} / 5（{count}件）。",
    returns14: "14日間返品",
    authentic: "正規品",
  },
  cart: {
    title: "ショッピングカート",
    empty: "カートは空です",
    emptyHint: "お気に入りの商品を見つけてカートに追加してください。",
    startShopping: "買い物を始める",
    freeShippingUnlocked: "送料無料になりました",
    addForFreeShipping: "あと {amount} で送料無料",
    couponCode: "クーポンコード",
    apply: "適用",
    invalidCode: "無効なコード",
    subtotal: "小計",
    discount: "割引",
    shipping: "配送",
    free: "無料",
    atCheckout: "購入手続きで確定",
    total: "合計",
    checkout: "購入手続きへ",
    secureCheckout: "安全な購入手続き",
    shippingTo: "配送先: {country}",
    remove: "削除",
    decrease: "数量を減らす",
    increase: "数量を増やす",
  },
  checkout: {
    stepAddress: "住所",
    stepShipping: "配送",
    stepPayment: "支払い",
    stepReview: "確認",
    cartMissing: "カートのセッションがありません。ページを更新して再度お試しください。",
    noShippingMethod: "この住所で利用できる配送方法がありません。",
    unsafePaymentRedirect: "注文は作成されましたが、支払い先URLが無効または安全ではありません。",
    emptyDescription: "購入手続きの前に商品をカートへ追加してください。",
    browseShop: "ショップを見る",
    billingShippingAddress: "請求先・配送先住所",
    addressHelp: "HΛW¥Λ × GΛRH¥ TΞCH がこの住所から利用可能な配送方法を計算します。",
    email: "メールアドレス",
    fullName: "氏名",
    phone: "電話番号",
    postalCode: "郵便番号",
    address: "住所",
    city: "市区町村",
    stateProvince: "都道府県 / 地域",
    shippingMethod: "配送方法",
    shippingRatesHelp: "料金は HΛW¥Λ × GΛRH¥ TΞCH の配送ゾーンから直接計算されます。",
    noShippingRate: "この住所への配送料金が HΛW¥Λ × GΛRH¥ TΞCH から返されませんでした。",
    noShippingRequired: "この注文は配送不要です。",
    paymentMethod: "支払い方法",
    paymentHelp: "この HΛW¥Λ × GΛRH¥ TΞCH カートで有効かつ利用可能な支払い方法のみ表示します。",
    gatewayAdapterRequired: "決済ゲートウェイ連携が必要です",
    noEligibleGateway: "現在利用できる決済ゲートウェイがありません。",
    noCardStorage: "HΛW¥Λ × GΛRH¥ TΞCH はカード情報を保存しません。",
    reviewOrder: "注文内容を確認",
    notRequired: "不要",
    back: "戻る",
    calculateShipping: "配送料を計算",
    continueToPayment: "支払いへ進む",
    placeOrder: "注文を確定",
    wooSummary: "HΛW¥Λ × GΛRH¥ TΞCH 注文概要",
    items: "商品",
    pricingStockWoo: "価格・在庫は HΛW¥Λ × GΛRH¥ TΞCH から取得",
    cartTokenSession: "Cart-Token によるカートセッション",
    orderCreated: "注文が作成されました",
    orderNumber: "注文番号",
    status: "ステータス",
    returnHome: "ホームへ戻る",
  },
  general: {
    platformFoundations: "プラットフォーム基盤",
    wordpressManaged: "HΛW¥Λ × GΛRH¥ TΞCH 管理",
    wooCommerceCommerce: "HΛW¥Λ × GΛRH¥ TΞCH コマース",
    mobileFirst: "モバイルファースト",
    localizedExperience: "市場別ローカライズ",
    interfaceLanguage: "表示言語",
    oneStorefront: "ひとつのストア · GARHY Native Commerce",
  },
};

const MS: MarketUiCopy = {
  product: {
    bestSeller: "Terlaris",
    trending: "Popular",
    new: "Baharu",
    limited: "Terhad",
    quickView: "Lihat pantas",
    add: "Tambah",
    reviews: "ulasan",
    freeShipping: "Penghantaran percuma",
    fastDelivery: "Penghantaran pantas",
    addToCart: "Tambah ke troli",
    wishlist: "Senarai hajat",
    noReviewsYet: "Belum ada ulasan",
    productNotFound: "Produk tidak ditemui",
    productNotFoundDescription:
      "Produk ini tidak tersedia atau telah dialih keluar. Terokai katalog untuk produk lain.",
    browseCatalog: "Terokai katalog",
    description: "Penerangan",
    noDescription: "Belum ada penerangan produk.",
    noProductReviews: "Produk ini belum mempunyai ulasan.",
    averageRating: "Purata penilaian {rating} / 5 daripada {count} ulasan.",
    returns14: "Pemulangan 14 hari",
    authentic: "Tulen",
  },
  cart: {
    title: "Troli anda",
    empty: "Troli anda kosong",
    emptyHint: "Temui produk yang anda suka dan tambahkannya di sini.",
    startShopping: "Mula membeli-belah",
    freeShippingUnlocked: "Penghantaran percuma diaktifkan",
    addForFreeShipping: "Tambah {amount} untuk penghantaran percuma",
    couponCode: "Kod kupon",
    apply: "Gunakan",
    invalidCode: "Kod tidak sah",
    subtotal: "Jumlah kecil",
    discount: "Diskaun",
    shipping: "Penghantaran",
    free: "Percuma",
    atCheckout: "Semasa checkout",
    total: "Jumlah",
    checkout: "Checkout",
    secureCheckout: "Checkout selamat",
    shippingTo: "Hantar ke {country}",
    remove: "Buang",
    decrease: "Kurangkan kuantiti",
    increase: "Tambah kuantiti",
  },
  checkout: {
    stepAddress: "Alamat",
    stepShipping: "Penghantaran",
    stepPayment: "Pembayaran",
    stepReview: "Semakan",
    cartMissing: "Sesi troli tidak ditemui. Muat semula halaman dan cuba lagi.",
    noShippingMethod: "Tiada kaedah penghantaran tersedia untuk alamat ini.",
    unsafePaymentRedirect: "Pesanan dicipta tetapi pautan pembayaran tidak sah atau tidak selamat.",
    emptyDescription: "Tambah produk ke troli sebelum meneruskan checkout.",
    browseShop: "Terokai kedai",
    billingShippingAddress: "Alamat bil & penghantaran",
    addressHelp: "HΛW¥Λ × GΛRH¥ TΞCH akan menggunakan alamat ini untuk mengira penghantaran yang layak.",
    email: "E-mel",
    fullName: "Nama penuh",
    phone: "Telefon",
    postalCode: "Poskod",
    address: "Alamat",
    city: "Bandar",
    stateProvince: "Negeri / wilayah",
    shippingMethod: "Kaedah penghantaran",
    shippingRatesHelp: "Kadar ini dikira terus daripada zon penghantaran HΛW¥Λ × GΛRH¥ TΞCH.",
    noShippingRate: "HΛW¥Λ × GΛRH¥ TΞCH tidak mengembalikan kadar penghantaran untuk alamat ini.",
    noShippingRequired: "Pesanan ini tidak memerlukan penghantaran.",
    paymentMethod: "Kaedah pembayaran",
    paymentHelp: "Hanya gerbang HΛW¥Λ × GΛRH¥ TΞCH yang diaktifkan dan layak untuk troli ini dipaparkan.",
    gatewayAdapterRequired: "Integrasi gerbang diperlukan",
    noEligibleGateway: "Tiada gerbang pembayaran yang layak tersedia sekarang.",
    noCardStorage: "HΛW¥Λ × GΛRH¥ TΞCH tidak menyimpan data kad pembayaran.",
    reviewOrder: "Semak pesanan",
    notRequired: "Tidak diperlukan",
    back: "Kembali",
    calculateShipping: "Kira penghantaran",
    continueToPayment: "Teruskan ke pembayaran",
    placeOrder: "Buat pesanan",
    wooSummary: "Ringkasan HΛW¥Λ × GΛRH¥ TΞCH",
    items: "Item",
    pricingStockWoo: "Harga dan stok daripada HΛW¥Λ × GΛRH¥ TΞCH",
    cartTokenSession: "Sesi troli melalui Cart-Token",
    orderCreated: "Pesanan dicipta",
    orderNumber: "Nombor pesanan",
    status: "Status",
    returnHome: "Kembali ke utama",
  },
  general: {
    platformFoundations: "Asas platform",
    wordpressManaged: "Diurus dengan HΛW¥Λ × GΛRH¥ TΞCH",
    wooCommerceCommerce: "Dagangan HΛW¥Λ × GΛRH¥ TΞCH",
    mobileFirst: "Pengalaman mobile-first",
    localizedExperience: "Pengalaman pasaran tempatan",
    interfaceLanguage: "Bahasa antara muka",
    oneStorefront: "Satu kedai · GARHY Native Commerce",
  },
};

export function getMarketUi(locale?: string | null): MarketUiCopy {
  const value = locale?.toLowerCase() ?? "en";
  if (value.startsWith("ar")) return AR;
  if (value.startsWith("de")) return DE;
  if (value.startsWith("fr")) return FR;
  if (value.startsWith("it")) return IT;
  if (value.startsWith("zh")) return ZH;
  if (value.startsWith("ja")) return JA;
  if (value.startsWith("ms")) return MS;
  return EN;
}

export function interpolate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  );
}
