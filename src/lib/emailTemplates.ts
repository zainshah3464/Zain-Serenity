export function escapeEmailHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] || character);
}

export function escapeEmailAttribute(value: string): string {
  return escapeEmailHtml(value).replace(/`/g, "&#96;");
}

function getEmailHeaderImageUrl(): string {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL;
  if (!configuredBaseUrl) return "";
  try {
    return new URL("/images/email-header.png", configuredBaseUrl).toString();
  } catch {
    return "";
  }
}

export function getEmailWrapper(title: string, content: string): string {
  const safeTitle = escapeEmailHtml(title);
  const headerImageUrl = getEmailHeaderImageUrl();
  const headerBackground = headerImageUrl
    ? `background-color:#0f766e; background-image:url('${escapeEmailAttribute(headerImageUrl)}'); background-position:center; background-size:cover; background-repeat:no-repeat;`
    : "background-color:#0f766e;";
  const headerBackgroundAttribute = headerImageUrl ? ` background="${escapeEmailAttribute(headerImageUrl)}"` : "";

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${safeTitle} | Zain's Serenity</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { margin: 0; padding: 0; background-color: #f8fafc; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table { border-collapse: collapse; }
        img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
        a { color: #0f766e; text-decoration: none; }
        body, table, td, p, a, h1, h2, h3, span, div { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
        .email-wrapper { max-width: 580px; margin: 30px auto; background: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.03); width: 100%; }
        .email-header { ${headerBackground} padding: 60px 36px 50px; text-align: center; position: relative; border-bottom: 4px solid #f0fdfa; }
        .email-header::after { content: ''; position: absolute; inset: 0; background: rgba(15, 76, 72, 0.48); z-index: 0; }
        .email-header h1, .email-header p { position: relative; z-index: 1; color: #ffffff; }
        .email-header h1 { font-size: 40px; font-weight: 800; letter-spacing: -0.8px; line-height: 1.1; margin: 0; text-shadow: 0 2px 8px rgba(0,0,0,0.3); }
        .email-header p { margin: 10px 0 0; font-size: 17px; font-weight: 500; opacity: 0.95; text-shadow: 0 1px 4px rgba(0,0,0,0.2); }
        .email-body { padding: 50px 40px; background-color: #ffffff; }
        .email-body h2 { color: #1e293b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0 0 20px; line-height: 1.25; }
        .email-body p { color: #475569; font-size: 17px; line-height: 1.75; margin: 0 0 24px; }
        .divider { width: 100%; height: 1px; background: linear-gradient(to right, #e2e8f0 0%, #cbd5e1 50%, #e2e8f0 100%); margin: 36px 0 32px; }
        .highlight-box { background: #f0fdfa; border-left: 4px solid #0d9488; border-radius: 0 12px 12px 0; padding: 20px 24px; margin: 24px 0; }
        .highlight-box p { margin: 0; color: #0f766e; font-weight: 500; }
        .email-button { display: inline-block; background: #0d9488; color: #ffffff !important; text-decoration: none; padding: 16px 40px; border-radius: 50px; font-weight: 700; font-size: 17px; letter-spacing: 0.3px; text-align: center; box-shadow: 0 10px 25px rgba(13, 148, 136, 0.35); margin: 12px 0 28px; border: none; }
        .email-button-outline { display: inline-block; background: transparent; color: #0f766e !important; text-decoration: none; padding: 14px 36px; border-radius: 50px; font-weight: 600; font-size: 16px; border: 2px solid #0d9488; margin: 8px 8px 24px 0; }
        .email-footer { background-color: #1e293b; padding: 36px 40px; text-align: center; color: #cbd5e1; border-top: 1px solid #334155; }
        .email-footer p { font-size: 14px; line-height: 1.7; margin: 0 0 8px; color: #94a3b8; }
        .email-footer a { color: #5eead4; font-weight: 600; }
        .footer-copyright { font-size: 13px; color: #64748b; margin-top: 20px; }
        @media only screen and (max-width: 600px) {
          .email-wrapper { margin: 12px auto; border-radius: 18px; width: 100%; }
          .email-header { padding: 32px 20px 28px; }
          .email-header h1 { font-size: 28px; }
          .email-header p { font-size: 13px; }
          .email-body { padding: 28px 20px; }
          .email-body h2 { font-size: 22px; }
          .email-body p { font-size: 15px; line-height: 1.6; }
          .email-button { padding: 12px 24px; font-size: 15px; display: block; width: auto; max-width: 100%; margin: 12px auto 20px; }
          .email-button-outline { padding: 10px 20px; font-size: 14px; margin: 6px 4px 16px 0; }
          .highlight-box { padding: 16px; }
          .divider { margin: 24px 0 20px; }
          .email-footer { padding: 28px 20px; }
          .email-footer p { font-size: 12px; }
          .footer-copyright { font-size: 11px; margin-top: 14px; }
        }
        @media only screen and (max-width: 400px) {
          .email-header h1 { font-size: 24px; }
          .email-header p { font-size: 12px; }
          .email-body h2 { font-size: 20px; }
          .email-body p { font-size: 14px; }
          .email-button { font-size: 14px; padding: 10px 20px; }
          .email-button-outline { font-size: 13px; padding: 8px 16px; }
          .email-footer { padding: 24px 16px; }
        }
      </style>
    </head>
    <body style="margin:0; padding:0; background-color:#f8fafc;">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
        <tr><td align="center" style="padding:30px 20px 50px;">
          <table class="email-wrapper" width="580" cellpadding="0" cellspacing="0" role="presentation" style="max-width:580px;width:100%;background:#ffffff;border-radius:24px;overflow:hidden;">
            <tr>
              <td class="email-header"${headerBackgroundAttribute} align="center" valign="middle" style="${headerBackground} padding:60px 36px 50px;text-align:center;border-bottom:4px solid #f0fdfa;">
                <!--[if mso]>
                <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:580px;height:190px;">
                  <v:fill type="frame" src="${escapeEmailAttribute(headerImageUrl)}" color="#0f766e" />
                  <v:textbox inset="0,0,0,0">
                <![endif]-->
                <div style="position:relative;z-index:1;color:#ffffff;">
                  <h1 style="font-size:36px;font-weight:800;line-height:1.15;margin:0;color:#ffffff;text-shadow:0 2px 8px rgba(0,0,0,.35);">Zain's Serenity</h1>
                  <p style="margin:10px 0 0;font-size:16px;font-weight:500;color:#ffffff;text-shadow:0 1px 4px rgba(0,0,0,.25);">Your Coastal Sanctuary</p>
                </div>
                <!--[if mso]></v:textbox></v:rect><![endif]-->
              </td>
            </tr>
            <tr><td class="email-body" style="padding:50px 40px;background:#ffffff;">
              <h2>${safeTitle}</h2>
              <div>${content}</div>
            </td></tr>
            <tr><td class="email-footer" style="background:#1e293b;padding:36px 40px;text-align:center;color:#cbd5e1;">
              <p style="font-size:16px;font-weight:600;color:#e2e8f0;margin-bottom:8px;">Zain's Serenity</p>
              <p>Demonstration website template<br>Replace this footer with the property's verified contact details.</p>
              <p class="footer-copyright" style="font-size:13px;color:#64748b;margin-top:20px;">&copy; ${new Date().getFullYear()} Zain's Serenity demo. Illustrative content.</p>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

function safeEmailHref(value: string): string {
  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? value : "#";
  } catch {
    return value.startsWith("/") ? value : "#";
  }
}

export function styledButton(href: string, text: string): string {
  return `<a href="${escapeEmailAttribute(safeEmailHref(href))}" class="email-button">${escapeEmailHtml(text)}</a>`;
}

export function styledOutlineButton(href: string, text: string): string {
  return `<a href="${escapeEmailAttribute(href)}" class="email-button-outline">${escapeEmailHtml(text)}</a>`;
}

export function styledHighlightBox(text: string): string {
  return `<div class="highlight-box"><p>${escapeEmailHtml(text)}</p></div>`;
}

export function styledDivider(): string {
  return `<div class="divider"></div>`;
}

export function welcomeNewAccountEmail(name: string, loginUrl: string) {
  return getEmailWrapper(
    "Your Account is Ready!",
    `
      <p>Hi ${escapeEmailHtml(name)},</p>
      <p>Thank you for joining <strong>Zain’s Serenity</strong>. Your account has been successfully created and verified. You are now ready to explore our peaceful retreat and make bookings.</p>
      ${styledHighlightBox("Start your journey with us – book your first stay today!")}
      ${styledButton(loginUrl, "Go to Your Account")}
      ${styledDivider()}
      <p style="font-size:14px;color:#64748b;">If you have any questions, feel free to reach out to our support team.</p>
    `
  );
}

export function welcomeBackEmail(name: string, loginUrl: string) {
  return getEmailWrapper(
    "Welcome Back!",
    `
      <p>Hi ${escapeEmailHtml(name)},</p>
      <p>We noticed a new sign-in to your <strong>Zain’s Serenity</strong> account. If this was you, you're all set – enjoy exploring our latest offers and managing your bookings.</p>
      ${styledHighlightBox("Glad to have you back!")}
      ${styledButton(loginUrl, "View My Bookings")}
      ${styledDivider()}
      <p style="font-size:14px;color:#64748b;">If this wasn't you, please reset your password immediately or contact our support.</p>
    `
  );
}
