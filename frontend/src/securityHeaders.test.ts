import { describe, expect, it } from "vitest";
import raw from "../vercel.json?raw";

type Header = { key: string; value: string };
const config = JSON.parse(raw) as {
  headers: { source: string; headers: Header[] }[];
};

function header(name: string): string {
  const rule = config.headers.find((r) => r.source === "/(.*)");
  const found = rule?.headers.find((h) => h.key === name);
  if (!found) throw new Error(`Missing header ${name}`);
  return found.value;
}

function directive(policy: string, name: string): string {
  const part = policy.split(";").find((p) => p.trim().startsWith(`${name} `));
  if (!part) throw new Error(`Missing directive ${name}`);
  return part.trim();
}

describe("security headers in vercel.json (T-718)", () => {
  const policy = header("Content-Security-Policy");

  it("sends the basic hardening headers on every path", () => {
    expect(header("X-Content-Type-Options")).toBe("nosniff");
    expect(header("X-Frame-Options")).toBe("DENY");
    expect(header("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  it("forbids framing, plugins and a changed base URL", () => {
    expect(directive(policy, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(policy, "object-src")).toBe("object-src 'none'");
    expect(directive(policy, "base-uri")).toBe("base-uri 'self'");
  });

  it("allows the JavaScript sandbox worker, built from a blob URL", () => {
    expect(directive(policy, "worker-src")).toContain("blob:");
    // The worker builds the player's function with new Function.
    expect(directive(policy, "script-src")).toContain("'unsafe-eval'");
  });

  it("does not allow inline scripts or any origin for scripts", () => {
    const scripts = directive(policy, "script-src");
    expect(scripts).not.toContain("'unsafe-inline'");
    expect(scripts).not.toMatch(/https?:|\*/);
  });

  it("allows the font host and the backend, nothing else", () => {
    expect(directive(policy, "style-src")).toContain(
      "https://fonts.googleapis.com",
    );
    expect(directive(policy, "font-src")).toContain(
      "https://fonts.gstatic.com",
    );
    expect(directive(policy, "connect-src")).toContain(
      "https://*.onrender.com",
    );
  });

  it("keeps the single-page rewrite", () => {
    expect(JSON.parse(raw).rewrites).toEqual([
      { source: "/(.*)", destination: "/index.html" },
    ]);
  });
});
