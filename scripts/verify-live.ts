import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve4 } from "node:dns/promises";
import { get } from "node:https";
import { isIPv4 } from "node:net";
import { setTimeout } from "node:timers/promises";

type LiveResponse = { status: number; robots: string; body: Buffer };
type LiveRequest = (url: URL) => Promise<LiveResponse>;

const timeout = 30_000;
const headers = { "User-Agent": "Mozilla/5.0" };

async function fetchLive(url: URL): Promise<LiveResponse> {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(timeout) });
  return {
    status: response.status,
    robots: response.headers.get("x-robots-tag") ?? "",
    body: Buffer.from(await response.arrayBuffer()),
  };
}

function isLookupFailure(error: unknown) {
  const cause = (error as { cause?: NodeJS.ErrnoException })?.cause;
  return cause?.code === "ENOTFOUND" && cause.syscall === "getaddrinfo";
}

// Keep the original HTTPS URL: only replace the OS hostname lookup, not TLS
// validation, SNI, Host, or the configured DNS resolver.
function requestResolved(url: URL, ip: string): Promise<LiveResponse> {
  assert.equal(url.protocol, "https:");
  assert.ok(isIPv4(ip), "Expected an IPv4 DNS answer");
  return new Promise((resolve, reject) => {
    const request = get(
      url,
      {
        headers: { ...headers, "Accept-Encoding": "identity" },
        signal: AbortSignal.timeout(timeout),
        family: 4,
        lookup(host, _options, callback) {
          if (host !== url.hostname) {
            callback(new Error("Unexpected lookup hostname"), "", 4);
            return;
          }
          callback(null, ip, 4);
        },
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("error", reject);
        response.on("end", () =>
          resolve({
            status: response.statusCode ?? 0,
            robots: String(response.headers["x-robots-tag"] ?? ""),
            body: Buffer.concat(chunks),
          }),
        );
      },
    );
    request.on("error", reject);
  });
}

export async function readLive(
  url: URL,
  request: LiveRequest = fetchLive,
  resolver: (hostname: string) => Promise<string[]> = resolve4,
  resolvedRequest = requestResolved,
): Promise<LiveResponse> {
  try {
    return await request(url);
  } catch (error) {
    if (!isLookupFailure(error)) throw error;
    const addresses = await resolver(url.hostname);
    assert.ok(addresses.length > 0, "No IPv4 DNS answers for " + url.hostname);
    return resolvedRequest(url, addresses[0]);
  }
}

const delays = [0, 1000, 3000, 8000];
export async function verifyLive(
  endpoint: URL,
  file: string,
  expected: Buffer,
  request: LiveRequest = readLive,
  pause: (delay: number) => Promise<void> = setTimeout,
) {
  for (const [attempt, delay] of delays.entries()) {
    if (delay) await pause(delay);
    // A new cache-buster is needed when a prior attempt saw the old deployment.
    const url = new URL(endpoint);
    url.searchParams.set("attempt", String(attempt));
    try {
      const response = await request(url);
      assert.equal(response.status, 200, "Live status " + url.pathname);
      assert.ok(!response.robots.includes("noindex"), "Production is not crawlable");
      let actual = response.body;
      if (file.endsWith(".html")) {
        // Cloudflare Web Analytics can inject its own beacon after the footer.
        actual = Buffer.from(
          actual
            .toString("utf8")
            .replace(
              /<script\b[^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js[^"]*"[^>]*><\/script>\r?\n?/g,
              "",
            ),
        );
      }
      assert.equal(
        createHash("sha256").update(actual).digest("hex"),
        createHash("sha256").update(expected).digest("hex"),
        "Live content differs " + url.hostname + url.pathname,
      );
      return;
    } catch (error) {
      // Only propagation-related verification mismatches or a missing DNS name
      // can retry. TLS, other network failures, and programming errors fail closed.
      const missingDns = (error as NodeJS.ErrnoException)?.code === "ENOTFOUND";
      if (
        attempt === delays.length - 1 ||
        (!(error instanceof assert.AssertionError) && !missingDns)
      )
        throw error;
    }
  }
}
