import { createHash } from "node:crypto";
import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createRateLimit } from "@/lib/rate-limit";

const fixtureLimit = createRateLimit({
  name: "hana-local-burst",
  limit: 60,
  windowMs: 60_000,
});

export function createHanaRateLimit(member: boolean) {
  return createMiddleware({ type: "function" }).server(async ({ next, context }) => {
    // Fixture-only UI QA remains independent of a database; production rejects
    // this mode in the authoritative commerce module.
    if (process.env.GT_COMMERCE_FIXTURE_MODE === "1" && process.env.VERCEL_ENV !== "production") {
      return next();
    }
    const request = getRequest();
    // Vercel overwrites this header at ingress. Untrusted non-Vercel hosts share
    // one conservative anonymous bucket instead of trusting spoofed client IPs.
    const ip = process.env.VERCEL
      ? request?.headers.get("x-vercel-forwarded-for") ||
        request?.headers.get("x-forwarded-for") ||
        "unknown"
      : "non-vercel";
    // The preceding auth middleware supplies this context at runtime. Guests
    // have no auth context and must still reach their read-only limit safely.
    const userId = (context as unknown as { userId?: string } | undefined)?.userId;
    if (member && !userId) throw new Error("Unauthorized.");
    const subject = createHash("sha256")
      .update(member ? userId! : ip)
      .digest("hex");
    try {
      const { takeNativeHanaRequest } = await import("@/lib/commerce/native-commerce.server");
      const allowed = await takeNativeHanaRequest({
        scope: member ? "hana-member" : "hana-guest",
        subjectHash: subject,
        limit: member ? 20 : 10,
        windowSeconds: 600,
      });
      if (!allowed) throw new Error("limit");
    } catch {
      throw new Error(
        "HANA is temporarily unavailable or the request limit was reached. Please try later.",
      );
    }
    return next();
  });
}

// A small local guard remains defense in depth before hitting the shared store.
export const hanaLocalBurstLimit = fixtureLimit;
