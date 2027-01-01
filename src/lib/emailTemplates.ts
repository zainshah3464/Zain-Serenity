export function escapeEmailHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] || character);
}

export function escapeEmailAttribute(value: string): string {
  return escapeEmailHtml(value).replace(/`/g, "&#96;");
}

function getEmailHeaderImageUrl(): string {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL;
  if (!configuredBaseUrl) return "";
  try {
    const base = new URL(configuredBaseUrl);
    if (!["https:", "http:"].includes(base.protocol)) return "";
    return new URL("/images/email-header.png", base).toString();
  } catch {
    return "";
  }
}

function safeEmailHref(value: string): string {
  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? value : "#";
  } catch {
    return value.startsWith("/") ? value : "#";
  }
}

export function getEmailWrapper(title: string, content: string): string {
  const safeTitle = escapeEmailHtml(title);
  const headerImageUrl = getEmailHeaderImageUrl();
  const headerBackground = headerImageUrl
    ? `background-color:#0E1510;background-image:url('${escapeEmailAttribute(headerImageUrl)}');background-position:center;background-size:cover;background-repeat:no-repeat;`
    : "background-color:#0E1510;";
  const headerBackgroundAttribute = headerImageUrl
    ? ` background="${escapeEmailAttribute(headerImageUrl)}"`
    : "";
  const outlookBackground = headerImageUrl
    ? `<!--[if mso]>
      <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:580px;height:200px;">
        <v:fill type="frame" src="${escapeEmailAttribute(headerImageUrl)}" color="#0E1510" />
        <v:textbox inset="0,0,0,0">
      <![endif]-->
      <div style="position:relative;z-index:1;color:#F1EFE6;">
        <p style="margin:0 0 12px;color:#D9FB62;font:10px/1.5 Arial,sans-serif;letter-spacing:3px;">STILL / SOLA</p>
        <h1 style="margin:0;color:#F1EFE6;font:normal 36px/1.12 Georgia,serif;letter-spacing:-1px;">Zain's Serenity</h1>
        <p style="margin:12px 0 0;color:#F1EFE6;font:13px/1.5 Arial,sans-serif;">HOSPITALITY / STAYS</p>
      </div>
      <!--[if mso]></v:textbox></v:rect><![endif]-->`
    : `<div style="position:relative;z-index:1;color:#F1EFE6;">
        <p style="margin:0 0 12px;color:#D9FB62;font:10px/1.5 Arial,sans-serif;letter-spacing:3px;">STILL / SOLA</p>
        <h1 style="margin:0;color:#F1EFE6;font:normal 36px/1.12 Georgia,serif;letter-spacing:-1px;">Zain's Serenity</h1>
        <p style="margin:12px 0 0;color:#F1EFE6;font:13px/1.5 Arial,sans-serif;">HOSPITALITY / STAYS</p>
      </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${safeTitle} | Zain's Serenity</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;padding:0;background:#F1EFE6;color:#17211B;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
    table{border-collapse:collapse}
    a{color:#17211B;text-decoration:none}
    .email-wrapper{width:100%;max-width:580px;margin:0 auto;background:#FBFAF5;border:1px solid #D9DED3}
    .email-header{padding:48px 30px;background:#0E1510;border-bottom:3px solid #D9FB62;text-align:center}
    .email-body{padding:38px 36px;background:#FBFAF5;color:#17211B;font:15px/1.75 Arial,Helvetica,sans-serif}
    .email-body h2{margin:0 0 20px;color:#17211B;font:normal 28px/1.2 Georgia,serif;letter-spacing:-.5px}
    .email-body p{margin:0 0 18px;color:#58635A;font-size:15px;line-height:1.75}
    .email-body strong{color:#17211B}
    .email-footer{padding:28px 30px;background:#0E1510;border-top:1px solid #344338;text-align:center}
    .email-footer p{margin:0 0 8px;color:#A8B2A4;font:12px/1.7 Arial,Helvetica,sans-serif}
    .email-footer .email-footer-brand{color:#F1EFE6;font:normal 18px/1.2 Georgia,serif}
    .footer-copyright{margin-top:16px!important;color:#A8B2A4!important;font-size:10px!important}
    .divider{width:100%;height:1px;margin:26px 0;background:#D9DED3}
    .highlight-box{margin:22px 0;padding:17px 19px;border-left:3px solid #D9FB62;border-radius:0 10px 10px 0;background:#E8E7DC}
    .highlight-box p{margin:0;color:#17211B;font-weight:600}
    .email-button{display:inline-block;margin:10px 0 24px;padding:14px 28px;border:1px solid #D9FB62;border-radius:999px;background:#D9FB62;color:#17211B!important;font-weight:700;font-size:13px;line-height:1.3;text-align:center}
    .email-button-outline{display:inline-block;margin:8px 8px 20px 0;padding:12px 24px;border:1px solid #17211B;border-radius:999px;background:transparent;color:#17211B!important;font-weight:700;font-size:13px}
    .email-detail-table{width:100%;margin:18px 0;border-collapse:collapse}
    .email-detail-table td{padding:10px 0;border-bottom:1px solid #D9DED3;color:#58635A;font-size:13px;vertical-align:top}
    .email-detail-table td:first-child{width:34%;padding-right:12px;color:#17211B;font-weight:700}
    .email-message{padding:16px;border:1px solid #D9DED3;border-radius:10px;background:#F1EFE6;color:#17211B;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.7}
    @media only screen and (max-width:600px){
      .email-header{padding:34px 20px}
      .email-body{padding:28px 20px}
      .email-body h2{font-size:23px}
      .email-body p{font-size:14px}
      .email-footer{padding:24px 18px}
      .email-button{display:block;width:100%;max-width:100%;padding:13px 18px}
      .email-detail-table td:first-child{width:40%}
    }
    @media only screen and (max-width:380px){.email-header h1{font-size:29px!important}.email-body{padding:24px 16px}}
  </style>
</head>
<body style="margin:0;padding:0;background:#F1EFE6;color:#17211B;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;background:#F1EFE6;">
    <tr><td align="center" style="padding:28px 14px 40px;">
      <table class="email-wrapper" role="presentation" width="580" cellpadding="0" cellspacing="0" style="width:100%;max-width:580px;background:#FBFAF5;border:1px solid #D9DED3;">
        <tr>
          <td class="email-header" align="center" valign="middle"${headerBackgroundAttribute} style="${headerBackground}padding:48px 30px;border-bottom:3px solid #D9FB62;text-align:center;">
            ${outlookBackground}
          </td>
        </tr>
        <tr><td class="email-body" style="padding:38px 36px;background:#FBFAF5;color:#17211B;font:15px/1.75 Arial,Helvetica,sans-serif;">
          <h2 style="margin:0 0 20px;color:#17211B;font:normal 28px/1.2 Georgia,serif;">${safeTitle}</h2>
          <div>${content}</div>
        </td></tr>
        <tr><td class="email-footer" style="padding:28px 30px;background:#0E1510;text-align:center;">
          <p class="email-footer-brand" style="margin:0 0 8px;color:#F1EFE6;font:normal 18px/1.2 Georgia,serif;">Zain's Serenity</p>
          <p style="margin:0;color:#A8B2A4;font:12px/1.7 Arial,Helvetica,sans-serif;">STILL / SOLA · HOSPITALITY / STAYS</p>
          <p class="footer-copyright" style="margin:16px 0 0;color:#A8B2A4;font:10px/1.7 Arial,Helvetica,sans-serif;">&copy; ${new Date().getFullYear()} Zain's Serenity demonstration website.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function styledButton(href: string, text: string): string {
  return `<a href="${escapeEmailAttribute(safeEmailHref(href))}" class="email-button" style="display:inline-block;padding:14px 28px;border:1px solid #D9FB62;border-radius:999px;background:#D9FB62;color:#17211B;text-decoration:none;font-weight:700;font-size:13px;">${escapeEmailHtml(text)}</a>`;
}

export function styledOutlineButton(href: string, text: string): string {
  return `<a href="${escapeEmailAttribute(safeEmailHref(href))}" class="email-button-outline" style="display:inline-block;padding:12px 24px;border:1px solid #17211B;border-radius:999px;color:#17211B;text-decoration:none;font-weight:700;font-size:13px;">${escapeEmailHtml(text)}</a>`;
}

export function styledHighlightBox(text: string): string {
  return `<div class="highlight-box" style="margin:22px 0;padding:17px 19px;border-left:3px solid #D9FB62;border-radius:0 10px 10px 0;background:#E8E7DC;"><p style="margin:0;color:#17211B;font-weight:600;">${escapeEmailHtml(text)}</p></div>`;
}

export function styledDivider(): string {
  return '<div class="divider" style="width:100%;height:1px;margin:26px 0;background:#D9DED3;"></div>';
}

function detailRow(label: string, value: string): string {
  return `<tr><td style="width:34%;padding:10px 12px 10px 0;border-bottom:1px solid #D9DED3;color:#17211B;font-size:13px;font-weight:700;vertical-align:top;">${escapeEmailHtml(label)}</td><td style="padding:10px 0;border-bottom:1px solid #D9DED3;color:#58635A;font-size:13px;line-height:1.6;vertical-align:top;">${escapeEmailHtml(value)}</td></tr>`;
}

export interface ContactEnquiryEmailInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export function contactEnquiryEmail(input: ContactEnquiryEmailInput): string {
  const rows = [
    detailRow("Name", input.name),
    detailRow("Email", input.email),
    ...(input.subject ? [detailRow("Subject", input.subject)] : []),
  ].join("");
  return getEmailWrapper(
    "New guest enquiry",
    `<p>A new message has been received through the property contact form.</p>
      <table class="email-detail-table" role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:18px 0;border-collapse:collapse;">${rows}</table>
      <p style="margin:20px 0 8px;color:#17211B;font-weight:700;">Message</p>
      <div class="email-message" style="padding:16px;border:1px solid #D9DED3;border-radius:10px;background:#F1EFE6;color:#17211B;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.7;">${escapeEmailHtml(input.message)}</div>
      <p style="margin-top:20px;">Reply directly to this email to respond to the guest.</p>`,
  );
}

export interface CancellationRequestEmailInput {
  bookingId: string;
  guestName: string;
  guestEmail: string;
  reason: string;
}

export function cancellationRequestEmail(input: CancellationRequestEmailInput): string {
  return getEmailWrapper(
    "Cancellation request received",
    `<p>A guest has requested a cancellation. Review the reservation and request details in the property workspace.</p>
      <table class="email-detail-table" role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:18px 0;border-collapse:collapse;">
        ${detailRow("Booking", input.bookingId)}
        ${detailRow("Guest", input.guestName)}
        ${detailRow("Email", input.guestEmail)}
      </table>
      <p style="margin:20px 0 8px;color:#17211B;font-weight:700;">Guest reason</p>
      <div class="email-message" style="padding:16px;border:1px solid #D9DED3;border-radius:10px;background:#F1EFE6;color:#17211B;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.7;">${escapeEmailHtml(input.reason)}</div>`,
  );
}

export interface CancellationDecisionEmailInput {
  bookingId: string;
  guestName: string;
  approved: boolean;
}

export function cancellationDecisionEmail(input: CancellationDecisionEmailInput): string {
  const decision = input.approved
    ? "Your cancellation request has been approved and the booking is now cancelled."
    : "Your cancellation request was not approved. Contact the property team if you need help.";
  return getEmailWrapper(
    input.approved ? "Cancellation approved" : "Cancellation update",
    `<p>Hello ${escapeEmailHtml(input.guestName || "Guest")},</p>
      <p>${decision}</p>
      ${styledHighlightBox(`Booking reference: ${input.bookingId}`)}
      <p>Please note: this demonstration does not process payment refunds automatically. Contact the property for any payment-related follow-up.</p>`,
  );
}

export function welcomeNewAccountEmail(name: string, loginUrl: string) {
  return getEmailWrapper(
    "Your account is ready",
    `<p>Hi ${escapeEmailHtml(name)},</p>
      <p>Thank you for joining <strong>Zain's Serenity</strong>. Your account is ready to use.</p>
      ${styledHighlightBox("You can now sign in to explore rooms and manage your reservations.")}
      ${styledButton(loginUrl, "Go to your account")}
      ${styledDivider()}
      <p style="font-size:13px;color:#58635A;">If you have questions, contact the property team.</p>`,
  );
}

export function welcomeBackEmail(name: string, loginUrl: string) {
  return getEmailWrapper(
    "Welcome back",
    `<p>Hi ${escapeEmailHtml(name)},</p>
      <p>We noticed a new sign-in to your <strong>Zain's Serenity</strong> account. If this was you, you're all set.</p>
      ${styledHighlightBox("Your bookings and guest details are ready when you need them.")}
      ${styledButton(loginUrl, "View my bookings")}
      ${styledDivider()}
      <p style="font-size:13px;color:#58635A;">If this wasn't you, reset your password or contact the property team.</p>`,
  );
}
