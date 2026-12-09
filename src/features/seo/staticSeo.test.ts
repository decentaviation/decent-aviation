import { describe, expect, it } from "bun:test";
import { DEFAULT_CANONICAL_ORIGIN, resolveCanonicalOrigin } from "./staticSeo.ts";

describe("resolveCanonicalOrigin", () => {
  it("returns default origin for empty or placeholder values", () => {
    expect(resolveCanonicalOrigin()).toBe(DEFAULT_CANONICAL_ORIGIN);
    expect(resolveCanonicalOrigin("")).toBe(DEFAULT_CANONICAL_ORIGIN);
    expect(resolveCanonicalOrigin("MY_APP_URL")).toBe(DEFAULT_CANONICAL_ORIGIN);
  });

  it("blocks ephemeral preview URLs and localhost", () => {
    expect(resolveCanonicalOrigin("https://ais-dev-123.run.app")).toBe(DEFAULT_CANONICAL_ORIGIN);
    expect(resolveCanonicalOrigin("https://ais-pre-abc.run.app")).toBe(DEFAULT_CANONICAL_ORIGIN);
    expect(resolveCanonicalOrigin("http://localhost:3000")).toBe(DEFAULT_CANONICAL_ORIGIN);
    expect(resolveCanonicalOrigin("http://127.0.0.1:8080")).toBe(DEFAULT_CANONICAL_ORIGIN);
  });

  it("strips www. and enforces https for valid domains", () => {
    expect(resolveCanonicalOrigin("http://www.decentaviation.com")).toBe("https://decentaviation.com");
    expect(resolveCanonicalOrigin("decentaviation.com")).toBe("https://decentaviation.com");
  });
});
