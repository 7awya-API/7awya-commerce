import { useRouterState } from "@tanstack/react-router";

type ArtworkKind = "square" | "wide";
type ArtworkTone = "standard" | "quiet";

type RouteArtwork = {
  src: string;
  kind: ArtworkKind;
  tone: ArtworkTone;
};

const STORE_IDENTITY_ROOT = "/assets/store-identity";

const ART = {
  home: "brand-01-lion-ring-gt-star.3919ab0f14.avif",
  catalog: "brand-02-lion-shield-gt-star.84a570e1ea.avif",
  product: "brand-03-lion-free-gt-star.73271541f3.avif",
  rebranding: "brand-04-lion-hex.aa7932df4a.avif",
  account: "brand-05-lion-round.91fe90e5f0.avif",
  auth: "brand-06-gt-app-square.e3ae1d58f8.avif",
  wishlist: "brand-07-gt-square-neon.c56ca0b2e6.avif",
  search: "brand-08-gt-round-neon.ec58b10252.avif",
  cart: "brand-09-gt-mark.32b51b376c.avif",
  checkout: "brand-10-gt-star-mark.5b46b6702c.avif",
  contact: "brand-11-gt-star-round.50e4bf8aff.avif",
  category: "brand-12-gt-star-alt.e1b4ac94cb.avif",
  subcategory: "brand-13-gt-neon-alt.54c1127ac4.avif",
  orders: "brand-14-wing-star.7b4ae459dd.avif",
  addresses: "brand-15-tech-rail.fc68c7edee.avif",
  coupons: "brand-16-rail-star.bebcf289f3.avif",
  notifications: "brand-17-panel-empty.f4b870d183.avif",
  profile: "brand-18-tech-banner.b2f9525575.avif",
  recentlyViewed: "brand-19-star-panel.5d37c6e3b2.avif",
  rewards: "brand-20-gt-app-neon.321e7ad3ee.avif",
  security: "brand-21-lion-gt-transparent.3968d41c4c.avif",
} as const;

function artwork(file: string, kind: ArtworkKind = "square", tone: ArtworkTone = "standard"): RouteArtwork {
  return { src: `${STORE_IDENTITY_ROOT}/${file}`, kind, tone };
}

function resolveRouteArtwork(pathname: string): RouteArtwork | null {
  if (pathname.startsWith("/admin")) return null;

  if (pathname === "/") return artwork(ART.home);
  if (pathname === "/auth") return artwork(ART.auth, "square", "quiet");
  if (pathname === "/cart") return artwork(ART.cart, "square", "quiet");
  if (pathname === "/checkout") return artwork(ART.checkout, "square", "quiet");
  if (pathname === "/contact") return artwork(ART.contact);
  if (pathname === "/search") return artwork(ART.search, "square", "quiet");
  if (pathname === "/wishlist") return artwork(ART.wishlist);
  if (pathname === "/rebranding/ma-store-to-garhy-tech") return artwork(ART.rebranding);
  if (pathname.startsWith("/product/")) return artwork(ART.product);

  if (pathname === "/catalog" || pathname === "/catalog/") return artwork(ART.catalog);
  if (pathname.startsWith("/catalog/")) {
    const segments = pathname.split("/").filter(Boolean);
    return segments.length >= 3 ? artwork(ART.subcategory) : artwork(ART.category);
  }

  if (pathname === "/account" || pathname === "/account/") return artwork(ART.account, "square", "quiet");
  if (pathname === "/account/addresses") return artwork(ART.addresses, "wide", "quiet");
  if (pathname === "/account/coupons") return artwork(ART.coupons, "wide", "quiet");
  if (pathname === "/account/notifications") return artwork(ART.notifications, "wide", "quiet");
  if (pathname === "/account/orders" || pathname.startsWith("/account/orders/")) {
    return artwork(ART.orders, "wide", "quiet");
  }
  if (pathname === "/account/profile") return artwork(ART.profile, "wide", "quiet");
  if (pathname === "/account/recently-viewed") return artwork(ART.recentlyViewed, "wide", "quiet");
  if (pathname === "/account/rewards") return artwork(ART.rewards, "square", "quiet");
  if (pathname === "/account/security" || pathname === "/account/settings") {
    return artwork(ART.security, "square", "quiet");
  }
  if (pathname === "/account/wallet") return artwork(ART.checkout, "square", "quiet");

  return null;
}

export function RouteBrandArtwork() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const selected = resolveRouteArtwork(pathname);

  if (!selected) return null;

  return (
    <div
      aria-hidden="true"
      data-route-brand-artwork
      data-art-kind={selected.kind}
      data-art-tone={selected.tone}
    >
      <img
        key={selected.src}
        src={selected.src}
        alt=""
        width={960}
        height={selected.kind === "wide" ? 540 : 960}
        loading="lazy"
        fetchPriority="low"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
