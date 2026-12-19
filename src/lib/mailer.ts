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

function renderShell(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  footerNote?: string;
  appOrigin?: string;
}): string {
  const safeOrigin = sanitizeUrl(params.appOrigin ?? "https://entrance-pro.vercel.app");
  const dashUrl = `${safeOrigin.replace(/\/$/, "")}/dashboard`;

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 28px;background:#0b1220;color:#ffffff;">
          <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#93c5fd;font-weight:700;">${escapeHtml(params.eyebrow)}</div>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:700;">${escapeHtml(params.heading)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          ${params.bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.55;color:#64748b;">
          <div>Entrance Pro &middot; B.Tech Entrance Preparation &amp; Admission Suite</div>
          <div style="margin-top:4px;"><a href="${escapeHtml(dashUrl)}" style="color:#64748b;text-decoration:none;">${escapeHtml(dashUrl)}</a></div>
          ${params.footerNote ? `<div style="margin-top:8px;font-size:11px;color:#64748b;">${params.footerNote}</div>` : ""}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderButton(href: string, label: string): string {
  const safeHref = escapeHtml(sanitizeUrl(href));
  return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:20px 0 14px;">
    <tr>
      <td style="background:#4f46e5;border-radius:8px;">
        <a href="${safeHref}" style="display:inline-block;padding:12px 22px;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;">${escapeHtml(label)}</a>
      </td>
    </tr>
  </table>`;
}

function renderMetaTable(rows: Array<[string, string]>): string {
  const trs = rows
    .map(
      ([label, value]) => `<tr>
        <td style="padding:6px 0;color:#64748b;font-size:13px;width:120px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:6px 0;color:#0f172a;font-size:13px;font-weight:600;vertical-align:top;">${escapeHtml(value)}</td>
      </tr>`
    )
    .join("");

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px;margin:14px 0 18px;">${trs}</table>`;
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
  const timestamp = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const safeOrigin = sanitizeUrl(params.appOrigin).replace(/\/$/, "");
  const dashUrl = `${safeOrigin}/dashboard`;
  const profileUrl = `${safeOrigin}/profile`;
  const supportEmail = "rakeshnagarajan86@gmail.com";

  if (params.isNewUser) {
    const subject = "Welcome to Entrance Pro - Your Engineering Exam Prep Account is Active";
    const text = [
      `Welcome to Entrance Pro, ${params.name}!`,
      "Your account is ready. Access official syllabi, CBT mock tests, and your Mistake Notebook.",
      `Dashboard: ${dashUrl}`,
      `To opt out of non-essential updates, email ${supportEmail} with subject Unsubscribe.`,
    ].join("\n");

    const bodyHtml = `
      <p style="margin:0 0 12px;font-size:15px;line-height:1.5;">Hi <strong>${escapeHtml(params.name)}</strong>,</p>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">
        Your account (<strong>${escapeHtml(params.to)}</strong>) is ready. Access official syllabi, CBT mock tests, and your Mistake Notebook.
      </p>
      ${renderButton(dashUrl, "Open Dashboard")}
      <p style="margin:0;font-size:12px;color:#64748b;word-break:break-all;">Direct link: <a href="${escapeHtml(dashUrl)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(dashUrl)}</a></p>
    `;

    const html = renderShell({
      eyebrow: "Entrance Pro Welcome",
      heading: `Welcome to Entrance Pro, ${params.name}!`,
      bodyHtml,
      appOrigin: safeOrigin,
      footerNote: `Do not want non-essential updates? Email <a href="mailto:${escapeHtml(supportEmail)}" style="color:#64748b;">${escapeHtml(supportEmail)}</a> with subject Unsubscribe.`,
    });

    await transporter.sendMail({
      from: `Entrance Pro <${smtpUser}>`,
      to: params.to,
      subject,
      text,
      html,
      headers: { "List-Unsubscribe": `<mailto:${supportEmail}?subject=Unsubscribe>` },
    });
    return;
  }

  const metaRows: Array<[string, string]> = [
    ["Account", params.to],
    ["Method", "Google OAuth"],
    ["Time", `${timestamp} IST`],
    ...(params.meta?.location ? [["Location", params.meta.location] as [string, string]] : []),
    ...(params.meta?.browser ? [["Browser / OS", params.meta.browser] as [string, string]] : []),
    ...(params.meta?.ipAddress ? [["IP Address", params.meta.ipAddress] as [string, string]] : []),
  ];

  const subject = "Entrance Pro - New Sign-In with Google";
  const text = [
    "New Google Sign-In Detected",
    `Hi ${params.name}, your account (${params.to}) signed in via Google on ${timestamp} IST.`,
    ...metaRows.map(([k, v]) => `${k}: ${v}`),
    `Open Dashboard: ${dashUrl}`,
    `Don't recognize this activity? Review your profile & security: ${profileUrl}`,
  ].join("\n");

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15px;line-height:1.5;">Hi <strong>${escapeHtml(params.name)}</strong>,</p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155;">
      Your account (<a href="mailto:${escapeHtml(params.to)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(params.to)}</a>) recently signed in via Google.
    </p>
    ${renderMetaTable(metaRows)}
    ${renderButton(dashUrl, "Open Dashboard")}
    <p style="margin:0 0 18px;font-size:12px;color:#64748b;word-break:break-all;">Direct link: <a href="${escapeHtml(dashUrl)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(dashUrl)}</a></p>
    <div style="border-top:1px solid #e2e8f0;padding-top:14px;">
      <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#0f172a;">Don&apos;t recognize this activity?</p>
      <p style="margin:0;font-size:12px;line-height:1.6;color:#475569;">
        Review your account in <a href="${escapeHtml(profileUrl)}" style="color:#4f46e5;text-decoration:none;">Profile &amp; Security</a> or contact <a href="mailto:${escapeHtml(supportEmail)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(supportEmail)}</a>. Common causes include a new browser, VPN, private relay, or campus network.
      </p>
    </div>
  `;

  const html = renderShell({
    eyebrow: "Entrance Pro Security",
    heading: "New Google Sign-In Detected",
    bodyHtml,
    appOrigin: safeOrigin,
  });

  await transporter.sendMail({
    from: `Entrance Pro <${smtpUser}>`,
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
  const safeLink = sanitizeUrl(params.resetLink);
  const subject = "Reset Your Entrance Pro Password (Expires in 30 Minutes)";
  const text = `Hi ${params.name}, reset your Entrance Pro password (expires in 30 minutes): ${safeLink}`;

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15px;line-height:1.5;">Hi <strong>${escapeHtml(params.name)}</strong>,</p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155;">
      We received a password reset request for your Entrance Pro account. This link expires in <strong>30 minutes</strong>.
    </p>
    ${renderButton(safeLink, "Reset Password")}
    <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;word-break:break-all;">
      If you did not request this, you can safely ignore this email.<br/>
      Direct link: <a href="${escapeHtml(safeLink)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(safeLink)}</a>
    </p>
  `;

  const html = renderShell({
    eyebrow: "Account Security",
    heading: "Reset your password",
    bodyHtml,
  });

  await transporter.sendMail({
    from: `Entrance Pro <${smtpUser}>`,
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
  const safeLink = sanitizeUrl(params.verifyLink);
  const subject = "Verify Your Entrance Pro Email Address (Expires in 24 Hours)";
  const text = `Hi ${params.name}, verify your Entrance Pro email address (expires in 24 hours): ${safeLink}`;

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15px;line-height:1.5;">Hi <strong>${escapeHtml(params.name)}</strong>,</p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155;">
      Please verify your email address to complete your Entrance Pro account setup. This link expires in <strong>24 hours</strong>.
    </p>
    ${renderButton(safeLink, "Verify Email")}
    <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;word-break:break-all;">
      If you did not create this account, you can safely ignore this email.<br/>
      Direct link: <a href="${escapeHtml(safeLink)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(safeLink)}</a>
    </p>
  `;

  const html = renderShell({
    eyebrow: "Account Verification",
    heading: "Verify your email address",
    bodyHtml,
  });

  await transporter.sendMail({
    from: `Entrance Pro <${smtpUser}>`,
    to: params.to,
    subject,
    text,
    html,
  });
}
