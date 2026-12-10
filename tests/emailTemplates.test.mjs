import test from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_BASE_URL = "https://demo.example.com";
const { getEmailWrapper, styledButton, styledHighlightBox } = await import("../src/lib/emailTemplates.ts");

test("email header restores the repository-owned background image", () => {
  const html = getEmailWrapper("Welcome", "<p>Hello guest</p>");
  assert.match(html, /https:\/\/demo\.example\.com\/images\/email-header\.png/);
  assert.match(html, /background-image:url\('/);
  assert.match(html, /<v:fill type="frame"/);
});

test("email wrapper escapes dynamic titles while retaining trusted body markup", () => {
  const html = getEmailWrapper("<script>alert(1)</script>", "<p>Trusted template content</p>");
  assert.doesNotMatch(html, /<title><script>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /<p>Trusted template content<\/p>/);
});

test("email buttons reject unsafe URL schemes and escape labels", () => {
  assert.match(styledButton("javascript:alert(1)", "<Open>"), /href="#"[^>]*>&lt;Open&gt;/);
  assert.match(styledButton("https://example.com/reset?a=1&b=2", "Reset"), /a=1&amp;b=2/);
});

test("highlight content is escaped", () => {
  assert.match(styledHighlightBox("<img src=x onerror=alert(1)>"), /&lt;img/);
});
