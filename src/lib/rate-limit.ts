import { isIP } from "node:net";

/**
 * Per-instance in-memory rate limiter for BE-HARDEN (R-03 / R-12).
 *
 * Architecture note:
 * This sliding-window store lives in `globalThis` per Node.js Serverless / runtime
 * instance. It protects a warm instance against bursts and survives Next.js HMR
 * reloads, but state is NOT shared across separate cold-started Vercel instances.
 * Shared distributed rate limiting (Redis / Vercel KV) belongs to the post-demo backlog.
 */

export const CONTACT_RATE_LIMIT_MAX_REQUESTS = 5;
export const CONTACT_RATE_LIMIT_WINDOW_MS = 60_000;

const CLEANUP_INTERVAL_MS = 60_000;
const MAX_RATE_LIMIT_BUCKETS = 5_000;
const MAX_IP_HEADER_LENGTH = 64;
const LOCAL_FALLBACK_IP = "local";

export type RateLimitOptions = {
  maxRequests?: number;
  windowMs?: number;
  now?: number;
};

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

type RateLimitStore = {
  buckets: Map<string, number[]>;
  lastCleanupAt: number;
};

const GLOBAL_STORE_KEY = "__astralicContactRateLimitStore" as const;

const globalForRateLimit = globalThis as typeof globalThis & {
  [GLOBAL_STORE_KEY]?: RateLimitStore;
};

function getRateLimitStore(): RateLimitStore {
  if (!globalForRateLimit[GLOBAL_STORE_KEY]) {
    globalForRateLimit[GLOBAL_STORE_KEY] = {
      buckets: new Map<string, number[]>(),
      lastCleanupAt: Date.now(),
    };
  }
  return globalForRateLimit[GLOBAL_STORE_KEY];
}

function normalizeIpCandidate(rawCandidate: string): string | null {
  let candidate = rawCandidate.trim();
  if (!candidate) {
    return null;
  }

  if (candidate.startsWith('"') && candidate.endsWith('"') && candidate.length > 2) {
    candidate = candidate.slice(1, -1).trim();
  }

  if (!candidate || candidate.length > MAX_IP_HEADER_LENGTH) {
    return null;
  }

  const bracketedIpv6Match = /^\[([^\]]+)\](?::\d{1,5})?$/.exec(candidate);
  if (bracketedIpv6Match) {
    candidate = bracketedIpv6Match[1];
  } else {
    const ipv4WithPortMatch = /^(\d{1,3}(?:\.\d{1,3}){3}):\d{1,5}$/.exec(candidate);
    if (ipv4WithPortMatch) {
      candidate = ipv4WithPortMatch[1];
    }
  }

  // Strip IPv6 zone identifier (e.g., fe80::1%lo0) before validation.
  const zoneIndex = candidate.indexOf("%");
  if (zoneIndex !== -1) {
    candidate = candidate.slice(0, zoneIndex);
  }

  if (candidate.toLowerCase().startsWith("::ffff:")) {
    const mappedIpv4 = candidate.slice(7);
    if (isIP(mappedIpv4) === 4) {
      return mappedIpv4;
    }
  }

  return isIP(candidate) !== 0 ? candidate.toLowerCase() : null;
}

/**
 * Safely extracts the client IP from Vercel / reverse-proxy headers:
 * 1. First IP in `x-forwarded-for`
 * 2. Fallback to `x-real-ip`
 * 3. Safe local identifier when running unproxied locally
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstHop = forwardedFor.split(",")[0] ?? "";
    const normalized = normalizeIpCandidate(firstHop);
    if (normalized) {
      return normalized;
    }
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    const normalized = normalizeIpCandidate(realIp);
    if (normalized) {
      return normalized;
    }
  }

  return LOCAL_FALLBACK_IP;
}

function pruneExpiredBuckets(
  store: RateLimitStore,
  windowStart: number,
  now: number
): void {
  for (const [bucketKey, timestamps] of store.buckets) {
    const latestTimestamp = timestamps[timestamps.length - 1];
    if (latestTimestamp === undefined || latestTimestamp <= windowStart) {
      store.buckets.delete(bucketKey);
      continue;
    }

    const firstValidIndex = timestamps.findIndex((ts) => ts > windowStart);
    if (firstValidIndex > 0) {
      store.buckets.set(bucketKey, timestamps.slice(firstValidIndex));
    }
  }

  store.lastCleanupAt = now;

  // Guard against memory exhaustion from high-cardinality spoofed keys inside one window.
  while (store.buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
    const oldestKey = store.buckets.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    store.buckets.delete(oldestKey);
  }
}

/**
 * Evaluates and updates the per-instance sliding-window rate limit for `key`.
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions = {}
): RateLimitResult {
  const maxRequests = Math.max(
    1,
    Math.floor(options.maxRequests ?? CONTACT_RATE_LIMIT_MAX_REQUESTS)
  );
  const windowMs = Math.max(
    1,
    Math.floor(options.windowMs ?? CONTACT_RATE_LIMIT_WINDOW_MS)
  );
  const now = options.now ?? Date.now();
  const windowStart = now - windowMs;

  const store = getRateLimitStore();

  if (
    now - store.lastCleanupAt >= CLEANUP_INTERVAL_MS ||
    store.buckets.size >= MAX_RATE_LIMIT_BUCKETS
  ) {
    pruneExpiredBuckets(store, windowStart, now);
  }

  const existing = store.buckets.get(key) ?? [];
  const activeTimestamps = existing.filter((ts) => ts > windowStart);

  if (activeTimestamps.length >= maxRequests) {
    // Refresh insertion order for LRU eviction if memory cap is approached.
    store.buckets.delete(key);
    store.buckets.set(key, activeTimestamps);

    const oldestInWindow = activeTimestamps[0] ?? now;
    const resetAt = oldestInWindow + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  activeTimestamps.push(now);
  store.buckets.delete(key);
  store.buckets.set(key, activeTimestamps);

  const oldestInWindow = activeTimestamps[0] ?? now;
  return {
    allowed: true,
    limit: maxRequests,
    remaining: Math.max(0, maxRequests - activeTimestamps.length),
    resetAt: oldestInWindow + windowMs,
    retryAfterSeconds: 0,
  };
}
