import { expect, test, vi } from "vitest";
import { readLive, verifyLive } from "./verify-live.ts";

const url = new URL("https://dashboard.3satsu.com/?sync=revision");
const expected = Buffer.from("<html>current</html>");
const ok = { status: 200, robots: "", body: expected };

test("uses configured DNS A answer only on ENOTFOUND/getaddrinfo, retaining original HTTPS URL", async () => {
  const error = new TypeError("fetch failed", {
    cause: Object.assign(new Error("missing name"), { code: "ENOTFOUND", syscall: "getaddrinfo" }),
  });
  const request = vi.fn().mockRejectedValue(error);
  const resolver = vi.fn().mockResolvedValue(["192.0.2.1"]);
  const resolved = vi.fn().mockResolvedValue(ok);
  await expect(readLive(url, request, resolver, resolved)).resolves.toEqual(ok);
  expect(resolver).toHaveBeenCalledWith("dashboard.3satsu.com");
  expect(resolved).toHaveBeenCalledWith(url, "192.0.2.1");

  request.mockResolvedValueOnce(ok);
  resolver.mockClear();
  resolved.mockClear();
  await expect(readLive(url, request, resolver, resolved)).resolves.toEqual(ok);
  expect(resolver).not.toHaveBeenCalled();
  expect(resolved).not.toHaveBeenCalled();
});

test("never falls back on TLS certificate, timeout, or non-lookup failures", async () => {
  const resolver = vi.fn();
  const resolved = vi.fn();
  for (const cause of [
    { code: "CERT_HAS_EXPIRED" },
    { code: "ETIMEDOUT", syscall: "connect" },
    { code: "ENOTFOUND", syscall: "other" },
  ]) {
    const error = new TypeError("fetch failed", { cause });
    await expect(readLive(url, vi.fn().mockRejectedValue(error), resolver, resolved)).rejects.toBe(
      error,
    );
  }
  expect(resolver).not.toHaveBeenCalled();
  expect(resolved).not.toHaveBeenCalled();
});

test("retries a stale response but accepts only matching status, indexing and content", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce({ ...ok, status: 404 })
    .mockResolvedValueOnce({ ...ok, robots: "noindex" })
    .mockResolvedValueOnce({ ...ok, body: Buffer.from("old") })
    .mockResolvedValue(ok);
  const pause = vi.fn().mockResolvedValue(undefined);
  await expect(verifyLive(url, "index.html", expected, request, pause)).resolves.toBeUndefined();
  expect(request.mock.calls.map(([value]) => value.searchParams.get("attempt"))).toEqual([
    "0",
    "1",
    "2",
    "3",
  ]);
  expect(pause.mock.calls).toEqual([[1000], [3000], [8000]]);
});

test("fails closed after four attempts and only HTML beacon differences are accepted", async () => {
  const pause = vi.fn().mockResolvedValue(undefined);
  const beacon = Buffer.from(
    '<html>current</html><script src="https://static.cloudflareinsights.com/beacon.min.js"></script>\n',
  );
  const request = vi.fn().mockResolvedValue({ ...ok, body: beacon });
  await expect(verifyLive(url, "index.html", expected, request, pause)).resolves.toBeUndefined();
  request.mockClear();
  await expect(verifyLive(url, "robots.txt", expected, request, pause)).rejects.toThrow(
    "Live content differs",
  );
  expect(request).toHaveBeenCalledTimes(4);
  request.mockClear();
  request.mockResolvedValue({ ...ok, body: Buffer.concat([expected, Buffer.from("\n")]) });
  await expect(verifyLive(url, "index.html", expected, request, pause)).rejects.toThrow(
    "Live content differs",
  );
  expect(request).toHaveBeenCalledTimes(4);
  request.mockClear();
  request.mockResolvedValue({ ...ok, robots: "noindex" });
  await expect(verifyLive(url, "index.html", expected, request, pause)).rejects.toThrow(
    "Production is not crawlable",
  );
  expect(request).toHaveBeenCalledTimes(4);
  request.mockClear();
  request.mockRejectedValue(new TypeError("certificate error"));
  await expect(verifyLive(url, "index.html", expected, request, pause)).rejects.toThrow(
    "certificate error",
  );
  expect(request).toHaveBeenCalledTimes(1);
});
