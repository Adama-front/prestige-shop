import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";

const hashKey = (key: string) =>
  createHash("sha256").update(key).digest("hex");

export const getClientIp = (request: Request) => {
  const trustedProxyIp =
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim();
  if (trustedProxyIp) return trustedProxyIp;

  const forwardedFor = request.headers.get("x-forwarded-for");
  // The last entry is the closest proxy hop, which is harder to spoof than
  // the first entry when an upstream proxy appends the client's address.
  const forwardedIp = forwardedFor?.split(",").at(-1)?.trim();
  return forwardedIp || "unknown";
};

let operationsSinceCleanup = 0;

export const consumeRateLimit = async (
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now()
) => {
  const hashedKey = hashKey(key);
  const currentTime = new Date(now);
  const resetAt = new Date(now + windowMs);
  const shouldCleanup = ++operationsSinceCleanup >= 500;
  if (shouldCleanup) operationsSinceCleanup = 0;

  try {
    const [bucket] = await prisma.$queryRaw<
      Array<{ count: number; resetAt: Date }>
    >(Prisma.sql`
      INSERT INTO "RateLimitBucket" ("key", "count", "resetAt")
      VALUES (${hashedKey}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "RateLimitBucket"."resetAt" <= ${currentTime} THEN 1
          ELSE LEAST("RateLimitBucket"."count" + 1, ${limit + 1})
        END,
        "resetAt" = CASE
          WHEN "RateLimitBucket"."resetAt" <= ${currentTime} THEN EXCLUDED."resetAt"
          ELSE "RateLimitBucket"."resetAt"
        END
      RETURNING "count", "resetAt"
    `);

    if (shouldCleanup) {
      void prisma.$executeRaw(Prisma.sql`
        DELETE FROM "RateLimitBucket" WHERE "resetAt" < ${currentTime}
      `).catch(() => undefined);
    }

    return {
      allowed: bucket.count <= limit,
      retryAfterSeconds: bucket.count <= limit
        ? 0
        : Math.max(1, Math.ceil((bucket.resetAt.getTime() - now) / 1000)),
      unavailable: false
    };
  } catch {
    // Fail closed: if the shared limiter cannot be reached, do not attempt auth.
    return { allowed: false, retryAfterSeconds: 60, unavailable: true };
  }
};

export const rateLimitResponse = (retryAfterSeconds: number) =>
  NextResponse.json(
    {
      error: {
        code: "rate_limit_exceeded",
        message: "Trop de tentatives. Réessayez plus tard."
      }
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "Cache-Control": "no-store"
      }
    }
  );

export const rateLimitUnavailableResponse = () =>
  NextResponse.json(
    {
      error: {
        code: "service_unavailable",
        message: "La vérification de sécurité est indisponible. Réessayez plus tard."
      }
    },
    { status: 503, headers: { "Cache-Control": "no-store" } }
  );
