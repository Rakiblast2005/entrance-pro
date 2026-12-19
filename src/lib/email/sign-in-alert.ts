export interface SignInAlertInput {
  userName: string;
  userEmail: string;
  provider?: string;
  timestampIst: string;
  location?: string;
  browser?: string;
  ipAddress?: string;
  dashboardUrl?: string;
  securityUrl?: string;
  supportEmail?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildSignInAlertEmail(input: SignInAlertInput) {
  const dashboardUrl = input.dashboardUrl ?? "https://entrance-pro.vercel.app/dashboard";
  const securityUrl = input.securityUrl ?? "https://entrance-pro.vercel.app/profile";
  const supportEmail = input.supportEmail ?? "entrancepro.team@gmail.com";
  const provider = input.provider ?? "Google";

  const rows: Array<[string, string]> = [
    ["Account", input.userEmail],
    ["Method", `${provider} OAuth`],
    ["Time", input.timestampIst],
    ...(input.location ? [["Location", input.location] as [string, string]] : []),
    ...(input.browser ? [["Browser / OS", input.browser] as [string, string]] : []),
    ...(input.ipAddress ? [["IP Address", input.ipAddress] as [string, string]] : []),
  ];

  const subject = `New ${provider} sign-in detected on Entrance Pro`;

  const text = [
    `New ${provider} sign-in detected on your Entrance Pro account`,
    "",
    `Hello ${input.userName},`,
    `Your Entrance Pro account (${input.userEmail}) recently signed in via ${provider}.`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    `Open Dashboard: ${dashboardUrl}`,
    "",
    "Don't recognize this activity?",
    `Review your account activity and revoke sessions: ${securityUrl}`,
    `Need help? Contact ${supportEmail}`,
  ].join("\n");

  const tableRowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:8px 0;color:#64748b;font-size:13px;width:120px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:8px 0;color:#0f172a;font-size:13px;font-weight:600;vertical-align:top;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 28px;background:#0b1220;color:#ffffff;">
          <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#93c5fd;font-weight:700;">Entrance Pro Security</div>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:700;">New ${escapeHtml(provider)} sign-in detected</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          <p style="margin:0 0 12px;font-size:15px;line-height:1.5;">Hello <strong>${escapeHtml(input.userName)}</strong>,</p>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">
            Your Entrance Pro account (<a href="mailto:${escapeHtml(input.userEmail)}" style="color:#2563eb;text-decoration:none;">${escapeHtml(input.userEmail)}</a>)
            recently signed in via ${escapeHtml(provider)}.
          </p>

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;margin-bottom:20px;">
            ${tableRowsHtml}
          </table>

          <table role="presentation" cellspacing="0" cellpadding="0" style="margin-bottom:22px;">
            <tr>
              <td style="background:#2563eb;border-radius:8px;">
                <a href="${escapeHtml(dashboardUrl)}" style="display:inline-block;padding:11px 18px;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;">Open Dashboard</a>
              </td>
              <td style="padding-left:12px;">
                <a href="${escapeHtml(securityUrl)}" style="font-size:13px;color:#2563eb;text-decoration:none;">Review security settings</a>
              </td>
            </tr>
          </table>

          <div style="border-top:1px solid #e2e8f0;padding-top:16px;">
            <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#0f172a;">Don't recognize this activity?</p>
            <p style="margin:0;font-size:13px;line-height:1.6;color:#475569;">
              Review your recent sessions in <a href="${escapeHtml(securityUrl)}" style="color:#2563eb;text-decoration:none;">Profile &amp; Security</a>
              or report it to <a href="mailto:${escapeHtml(supportEmail)}" style="color:#2563eb;text-decoration:none;">${escapeHtml(supportEmail)}</a>.
              Alerts can trigger from a new browser, VPN, private relay, or campus network.
            </p>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.5;color:#64748b;">
          <div>Entrance Pro · B.Tech Entrance Preparation &amp; Admission Suite</div>
          <div style="margin-top:4px;"><a href="${escapeHtml(dashboardUrl)}" style="color:#64748b;">${escapeHtml(dashboardUrl)}</a></div>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}
