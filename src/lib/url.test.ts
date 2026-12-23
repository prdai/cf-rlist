import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canonicalUrlKey, hasDuplicateUrl, normalizeUrl } from "./url";

describe("canonicalUrlKey", () => {
  const cases: { name: string; input: string; expected: string }[] = [
    { name: "strips query params", input: "https://example.com/post?utm_source=hn&ref=1", expected: "example.com/post" },
    { name: "strips hash fragment", input: "https://example.com/post#comments", expected: "example.com/post" },
    { name: "strips query and hash", input: "https://example.com/post?a=1#top", expected: "example.com/post" },
    { name: "ignores scheme", input: "http://example.com/post", expected: "example.com/post" },
    { name: "lowercases host", input: "https://EXAMPLE.COM/post", expected: "example.com/post" },
    { name: "preserves path case", input: "https://example.com/Post", expected: "example.com/Post" },
    { name: "strips leading www subdomain", input: "https://www.example.com/post", expected: "example.com/post" },
    { name: "keeps www when it is the domain label", input: "https://www.com/post", expected: "www.com/post" },
    { name: "strips trailing slashes on path", input: "https://example.com/post///", expected: "example.com/post" },
    { name: "strips root trailing slash", input: "https://example.com/", expected: "example.com" },
    { name: "normalizes bare domain", input: "example.com", expected: "example.com" },
    { name: "omits default https port", input: "https://example.com:443/post", expected: "example.com/post" },
    { name: "omits default http port", input: "http://example.com:80/post", expected: "example.com/post" },
    { name: "keeps non-default port", input: "https://www.example.com:8080/post/", expected: "example.com:8080/post" },
    { name: "keeps non-www subdomain", input: "https://docs.example.com/post", expected: "docs.example.com/post" },
  ];

  for (const { name, input, expected } of cases) {
    it(name, () => {
      assert.equal(canonicalUrlKey(normalizeUrl(input)), expected);
    });
  }
});

describe("hasDuplicateUrl", () => {
  const existing = [
    { url: "https://example.com/article?utm_medium=social" },
    { url: "https://docs.example.com/guide/" },
    { url: "" },
    { url: "not a url" },
  ];

  const cases: { name: string; candidate: string; duplicate: boolean }[] = [
    { name: "matches same host and path without query params", candidate: "https://example.com/article", duplicate: true },
    { name: "matches with different query params and hash", candidate: "https://example.com/article?ref=rss#intro", duplicate: true },
    { name: "matches across scheme, www, and trailing slash", candidate: "http://www.example.com/article/", duplicate: true },
    { name: "matches stored trailing slash without one", candidate: "https://docs.example.com/guide?v=2", duplicate: true },
    { name: "does not match different path", candidate: "https://example.com/other", duplicate: false },
    { name: "does not match different path case", candidate: "https://example.com/Article", duplicate: false },
    { name: "does not match different subdomain", candidate: "https://example.com/guide", duplicate: false },
    { name: "does not match different port", candidate: "https://example.com:8080/article", duplicate: false },
  ];

  for (const { name, candidate, duplicate } of cases) {
    it(name, () => {
      assert.equal(hasDuplicateUrl(existing, normalizeUrl(candidate)), duplicate);
    });
  }
});
