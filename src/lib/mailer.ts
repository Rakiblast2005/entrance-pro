import nodemailer from "nodemailer";

export interface AuthEmailMeta {
  location?: string;
  browser?: string;
  ipAddress?: string;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // fall through
  }
  return "https://entrance-pro.vercel.app/dashboard";
}

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function renderHumanCard(params: {
  title: string;
  bodyHtml: string;
  appOrigin?: string;
  footerNote?: string;
}): string {
  const safeOrigin = sanitizeUrl(params.appOrigin ?? "https://entrance-pro.vercel.app").replace(/\/$/, "");
  const dashUrl = `${safeOrigin}/dashboard`;

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:28px 16px;background:#f6f7f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;">
      <tr>
        <td style="padding:28px 30px 24px;">
          <div style="margin-bottom:18px;font-size:13px;font-weight:700;letter-spacing:0.01em;color:#3f3f46;">
            <span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:#4f46e5;margin-right:8px;vertical-align:middle;"></span>Entrance Pro
          </div>
          <h1 style="margin:0 0 14px;font-size:21px;line-height:1.3;font-weight:650;color:#09090b;">${escapeHtml(params.title)}</h1>
          ${params.bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 30px;border-top:1px solid #f4f4f5;font-size:12px;line-height:1.6;color:#71717a;">
          <div>Sent by the Entrance Pro team &middot; <a href="${escapeHtml(dashUrl)}" style="color:#52525b;text-decoration:underline;">Dashboard</a></div>
          ${params.footerNote ? `<div style="margin-top:4px;">${params.footerNote}</div>` : ""}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderButton(href: string, label: string): string {
  const safeHref = escapeHtml(sanitizeUrl(href));
  return `<div style="margin:22px 0 14px;">
    <a href="${safeHref}" style="display:inline-block;padding:11px 19px;background:#4f46e5;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;">${escapeHtml(label)}</a>
  </div>`;
}

function renderDetails(rows: Array<[string, string]>): string {
  const items = rows
    .map(
      ([label, value]) => `<tr>
        <td style="padding:5px 12px 5px 0;color:#71717a;font-size:13px;white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:5px 0;color:#18181b;font-size:13px;vertical-align:top;">${escapeHtml(value)}</td>
      </tr>`
    )
    .join("");

  return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:14px 0 6px;border-left:2px solid #e4e4e7;padding-left:14px;">${items}</table>`;
}

export async function sendGoogleAuthEmail(params: {
  to: string;
  name: string;
  isNewUser: boolean;
  appOrigin: string;
  meta?: AuthEmailMeta;
}) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[mailer] SMTP_USER / SMTP_PASS not set; skipping email to", escapeHtml(params.to));
    return;
  }

  const smtpUser = process.env.SMTP_USER!;
  const supportEmail = "entrancepro.team@gmail.com";
  const safeOrigin = sanitizeUrl(params.appOrigin).replace(/\/$/, "");
  const dashUrl = `${safeOrigin}/dashboard`;
  const profileUrl = `${safeOrigin}/profile`;
  const firstName = params.name.trim().split(/\s+/)[0] || params.name;

  if (params.isNewUser) {
    const subject = "Welcome to Entrance Pro";
    const text = [
      `Hey ${firstName},`,
      "",
      "Your Entrance Pro account is all set. Syllabi, CBT mocks, and your Mistake Notebook are ready whenever you want to dive in.",
      `Dashboard: ${dashUrl}`,
      "",
      `If you'd rather not get non-essential notes, reply with Unsubscribe or email ${supportEmail}.`,
    ].join("\n");

    const bodyHtml = `
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#27272a;">Hey ${escapeHtml(firstName)},</p>
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#27272a;">
        Your account (<strong>${escapeHtml(params.to)}</strong>) is ready. Your syllabi, CBT mock tests, and Mistake Notebook are all in one place.
      </p>
      ${renderButton(dashUrl, "Jump into Dashboard")}
      <p style="margin:0;font-size:12px;color:#71717a;word-break:break-all;">Or copy this link: <a href="${escapeHtml(dashUrl)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(dashUrl)}</a></p>
    `;

    const html = renderHumanCard({
      title: "Good to have you on Entrance Pro",
      bodyHtml,
      appOrigin: safeOrigin,
      footerNote: `Want fewer emails? Reply with Unsubscribe or write to <a href="mailto:${escapeHtml(supportEmail)}" style="color:#52525b;">${escapeHtml(supportEmail)}</a>.`,
    });

    await transporter.sendMail({
      from: `Entrance Pro <${smtpUser}>`,
      replyTo: supportEmail,
      to: params.to,
      subject,
      text,
      html,
      headers: { "List-Unsubscribe": `<mailto:${supportEmail}?subject=Unsubscribe>` },
    });
    return;
  }

  const timestamp = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const detailRows: Array<[string, string]> = [
    ["Account", params.to],
    ["Signed in with", "Google"],
    ["When", `${timestamp} IST`],
    ...(params.meta?.location ? [["Where", params.meta.location] as [string, string]] : []),
    ...(params.meta?.browser ? [["Device", params.meta.browser] as [string, string]] : []),
    ...(params.meta?.ipAddress ? [["IP", params.meta.ipAddress] as [string, string]] : []),
  ];

  const subject = "Quick heads-up: Google sign-in to Entrance Pro";
  const text = [
    `Hey ${firstName},`,
    "",
    `We just noticed a Google sign-in for ${params.to}.`,
    ...detailRows.map(([k, v]) => `${k}: ${v}`),
    "",
    `Dashboard: ${dashUrl}`,
    `Wasn't you? Check your profile (${profileUrl}) or reply to ${supportEmail}.`,
  ].join("\n");

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#27272a;">Hey ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 10px;font-size:15px;line-height:1.6;color:#27272a;">
      Just a quick note that your account signed in with Google. If that was you, you don&apos;t need to do anything.
    </p>
    ${renderDetails(detailRows)}
    ${renderButton(dashUrl, "Open Dashboard")}
    <p style="margin:0 0 20px;font-size:12px;color:#71717a;word-break:break-all;">Direct link: <a href="${escapeHtml(dashUrl)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(dashUrl)}</a></p>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#52525b;">
      <strong>Wasn&apos;t you?</strong> Take a look at <a href="${escapeHtml(profileUrl)}" style="color:#4f46e5;text-decoration:underline;">your profile</a> or simply reply to this email so we can help secure your account.
    </p>
  `;

  const html = renderHumanCard({
    title: "New sign-in to your account",
    bodyHtml,
    appOrigin: safeOrigin,
  });

  await transporter.sendMail({
    from: `Entrance Pro <${smtpUser}>`,
    replyTo: supportEmail,
    to: params.to,
    subject,
    text,
    html,
  });
}

export async function sendPasswordResetEmail(params: { to: string; name: string; resetLink: string }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[mailer] SMTP_USER / SMTP_PASS not set; skipping password reset email to", escapeHtml(params.to));
    return;
  }

  const smtpUser = process.env.SMTP_USER!;
  const supportEmail = "entrancepro.team@gmail.com";
  const safeLink = sanitizeUrl(params.resetLink);
  const firstName = params.name.trim().split(/\s+/)[0] || params.name;
  const subject = "Reset your Entrance Pro password";
  const text = `Hey ${firstName}, here's your password reset link (valid for 30 minutes): ${safeLink}`;

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#27272a;">Hey ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#27272a;">
      Someone asked to reset the password for <strong>${escapeHtml(params.to)}</strong>. Use the button below within 30 minutes to pick a new one.
    </p>
    ${renderButton(safeLink, "Reset Password")}
    <p style="margin:0;font-size:12px;line-height:1.6;color:#71717a;word-break:break-all;">
      Didn&apos;t ask for this? Ignore this note—your password stays as is.<br/>
      Link: <a href="${escapeHtml(safeLink)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(safeLink)}</a>
    </p>
  `;

  const html = renderHumanCard({
    title: "Reset your password",
    bodyHtml,
  });

  await transporter.sendMail({
    from: `Entrance Pro <${smtpUser}>`,
    replyTo: supportEmail,
    to: params.to,
    subject,
    text,
    html,
  });
}

export async function sendEmailVerificationEmail(params: { to: string; name: string; verifyLink: string }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[mailer] SMTP_USER / SMTP_PASS not set; skipping verification email to", escapeHtml(params.to));
    return;
  }

  const smtpUser = process.env.SMTP_USER!;
  const supportEmail = "entrancepro.team@gmail.com";
  const safeLink = sanitizeUrl(params.verifyLink);
  const firstName = params.name.trim().split(/\s+/)[0] || params.name;
  const subject = "Confirm your email for Entrance Pro";
  const text = `Hey ${firstName}, confirm your email address (link expires in 24 hours): ${safeLink}`;

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#27272a;">Hey ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#27272a;">
      Quick step before you get started: confirm that <strong>${escapeHtml(params.to)}</strong> belongs to you. This link works for 24 hours.
    </p>
    ${renderButton(safeLink, "Confirm Email")}
    <p style="margin:0;font-size:12px;line-height:1.6;color:#71717a;word-break:break-all;">
      Not your account? You can safely ignore this message.<br/>
      Link: <a href="${escapeHtml(safeLink)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(safeLink)}</a>
    </p>
  `;

  const html = renderHumanCard({
    title: "Confirm your email",
    bodyHtml,
  });

  await transporter.sendMail({
    from: `Entrance Pro <${smtpUser}>`,
    replyTo: supportEmail,
    to: params.to,
    subject,
    text,
    html,
  });
}
