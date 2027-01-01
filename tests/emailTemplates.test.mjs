import test from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_BASE_URL = "https://demo.example.com";
const { getEmailWrapper, styledButton, styledOutlineButton, styledHighlightBox, contactEnquiryEmail, cancellationRequestEmail, cancellationDecisionEmail } = await import("../src/lib/emailTemplates.ts");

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


test("email wrapper uses approved STILL / SOLA forest and citron palette", () => {
  const html = getEmailWrapper("Welcome", "<p>Hello guest</p>");
  assert.match(html, /background:#0E1510/);
  assert.match(html, /#D9FB62/);
  assert.match(html, /#F1EFE6/);
  assert.doesNotMatch(html, /#0f766e|#0d9488|#5eead4/i);
});

test("outline email buttons reject unsafe schemes", () => {
  assert.match(styledOutlineButton("javascript:alert(1)", "Open"), /href="#"[^>]*>Open/);
  assert.match(styledOutlineButton("mailto:guest@example.com", "Reply"), /href="mailto:guest@example.com"/);
});

test("contact enquiry template escapes submitted fields and preserves message line breaks", () => {
  const html = contactEnquiryEmail({
    name: "<img src=x>",
    email: "guest@example.com",
    subject: "<script>subject</script>",
    message: "First line\nSecond line <b>unsafe</b>",
  });
  assert.match(html, /&lt;img src=x&gt;/);
  assert.match(html, /&lt;script&gt;subject&lt;\/script&gt;/);
  assert.match(html, /First line\nSecond line &lt;b&gt;unsafe&lt;\/b&gt;/);
  assert.doesNotMatch(html, /<img src=x>|<script>subject/);
});

test("cancellation email templates escape guest-provided reason and name", () => {
  const request = cancellationRequestEmail({
    bookingId: "booking-123",
    guestName: "<script>guest</script>",
    guestEmail: "guest@example.com",
    reason: "<img src=x onerror=alert(1)>",
  });
  assert.match(request, /&lt;script&gt;guest&lt;\/script&gt;/);
  assert.match(request, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(request, /<script>guest|<img src=x/);

  const decision = cancellationDecisionEmail({
    bookingId: "booking-123",
    guestName: "<b>Guest</b>",
    approved: true,
  });
  assert.match(decision, /&lt;b&gt;Guest&lt;\/b&gt;/);
  assert.match(decision, /does not process payment refunds automatically/i);
});
