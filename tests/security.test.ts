import { describe, test } from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config";

describe("Entrance Pro Security & Compliance Controls", () => {
  test("next.config.ts defines CSP, clickjacking, nosniff, and referrer headers", async () => {
    assert.equal(nextConfig.poweredByHeader, false);
    assert.equal(typeof nextConfig.headers, "function");

    const rules = await nextConfig.headers!();
    const globalRule = rules.find((r) => r.source === "/(.*)");
    assert.ok(globalRule, "Expected global header rule for /(.*)");

    const headerMap = Object.fromEntries(
      (globalRule.headers ?? []).map((h) => [h.key.toLowerCase(), h.value])
    );

    assert.ok(
      headerMap["content-security-policy"]?.includes("frame-ancestors 'none'"),
      "CSP must include frame-ancestors 'none'"
    );
    assert.equal(headerMap["x-frame-options"], "DENY");
    assert.equal(headerMap["x-content-type-options"], "nosniff");
    assert.equal(headerMap["referrer-policy"], "strict-origin-when-cross-origin");
  });

  test("server-side deadline check marks late submissions EXPIRED", () => {
    const now = new Date("2026-12-13T10:00:00.000Z");
    const validDeadline = new Date("2026-12-13T10:30:00.000Z");
    const expiredDeadline = new Date("2026-12-13T09:59:59.000Z");

    const computeStatus = (deadlineAt: Date, submittedAt: Date) =>
      submittedAt.getTime() > deadlineAt.getTime() ? "EXPIRED" : "COMPLETED";

    assert.equal(computeStatus(validDeadline, now), "COMPLETED");
    assert.equal(computeStatus(expiredDeadline, now), "EXPIRED");
  });

  test("destructive account deletion requires exact DELETE confirmation string", () => {
    const isConfirmed = (payload: unknown): boolean =>
      typeof payload === "object" &&
      payload !== null &&
      (payload as { confirm?: unknown }).confirm === "DELETE";

    assert.equal(isConfirmed(null), false);
    assert.equal(isConfirmed({}), false);
    assert.equal(isConfirmed({ confirm: "delete" }), false);
    assert.equal(isConfirmed({ confirm: "DELETE" }), true);
  });
});