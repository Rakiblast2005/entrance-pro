import nodemailer from "nodemailer";

const wrap = (tag: string, attrs: string, inner: string) => String.fromCharCode(60) + tag + (attrs ? " " + attrs : "") + String.fromCharCode(62) + inner + String.fromCharCode(60) + "/" + tag + String.fromCharCode(62);
const btn = (href: string, label: string) => wrap("p", "style=margin:20px 0", wrap("a", "href=" + href + " style=display:inline-block;padding:12px 22px;background:#4f46e5;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600", label));
const card = (inner: string) => wrap("div", "style=font-family:Arial,sans-serif;max-width:540px;margin:0 auto;padding:28px;border:1px solid #e2e8f0;border-radius:12px;color:#0f172a;line-height:1.5", inner);

function escapeHtml(v: unknown): string {
  return String(v).split(String.fromCharCode(38)).join("&amp;").split(String.fromCharCode(60)).join("&lt;").split(String.fromCharCode(62)).join("&gt;").split(String.fromCharCode(34)).join("&quot;").split(String.fromCharCode(39)).join("&#39;");
}
function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}
export async function sendGoogleAuthEmail(params: { to: string; name: string; isNewUser: boolean; appOrigin: string }) {
  const transporter = getTransporter();
  if (!transporter) { console.warn("[mailer] SMTP_USER / SMTP_PASS not set; skipping email to", escapeHtml(params.to)); return; }
  const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const subject = params.isNewUser ? "Welcome to Entrance Pro - Your Engineering Exam Prep Account is Active" : "Entrance Pro - New Sign-In with Google";
  const heading = params.isNewUser ? "Welcome to Entrance Pro, " + escapeHtml(params.name) + "!" : "New Google Sign-In Detected";
  const message = params.isNewUser ? "Your account is ready. Access official syllabi, CBT mock tests, and your Mistake Notebook." : "Hi " + escapeHtml(params.name) + ", your account (" + escapeHtml(params.to) + ") signed in via Google on " + timestamp + " IST.";
  const dashUrl = params.appOrigin + "/dashboard";
  const unsubNote = params.isNewUser ? " To opt out of non-essential updates, reply with Unsubscribe or email rakeshnagarajan86@gmail.com." : "";
  const text = heading + " - " + message + " Dashboard: " + dashUrl + unsubNote;
  const html = card(wrap("h2", "style=margin:0 0 12px;font-size:20px", heading) + wrap("p", "style=margin:0 0 16px;color:#334155", message) + btn(escapeHtml(dashUrl), "Open Dashboard") + wrap("p", "style=margin:16px 0 0;font-size:12px;color:#64748b", "Direct link: " + escapeHtml(dashUrl)) + (params.isNewUser ? wrap("p", "style=margin:12px 0 0;font-size:11px;color:#64748b", "Do not want non-essential updates? Email rakeshnagarajan86@gmail.com with subject Unsubscribe.") : ""));
  const headers = params.isNewUser ? { "List-Unsubscribe": "<mailto:rakeshnagarajan86@gmail.com?subject=Unsubscribe>" } : undefined;
  await transporter.sendMail({ from: "Entrance Pro " + String.fromCharCode(60) + process.env.SMTP_USER + String.fromCharCode(62), to: params.to, subject, text, html, ...(headers ? { headers } : {}) });
}
export async function sendPasswordResetEmail(params: { to: string; name: string; resetLink: string }) {
  const transporter = getTransporter();
  if (!transporter) { console.warn("[mailer] SMTP_USER / SMTP_PASS not set; skipping password reset email to", escapeHtml(params.to)); return; }
  const subject = "Reset Your Entrance Pro Password (Expires in 30 Minutes)";
  const text = "Hi " + params.name + ", reset your Entrance Pro password (expires in 30 minutes): " + params.resetLink;
  const html = card(wrap("h2", "style=margin:0 0 12px;font-size:20px", "Reset your password") + wrap("p", "style=margin:0 0 12px;color:#334155", "Hi " + escapeHtml(params.name) + ", we received a password reset request for your Entrance Pro account. This link expires in 30 minutes.") + btn(escapeHtml(params.resetLink), "Reset Password") + wrap("p", "style=margin:16px 0 0;font-size:12px;color:#64748b", "If you did not request this, you can safely ignore this email. Link: " + escapeHtml(params.resetLink)));
  await transporter.sendMail({ from: "Entrance Pro " + String.fromCharCode(60) + process.env.SMTP_USER + String.fromCharCode(62), to: params.to, subject, text, html });
}
export async function sendEmailVerificationEmail(params: { to: string; name: string; verifyLink: string }) {
  const transporter = getTransporter();
  if (!transporter) { console.warn("[mailer] SMTP_USER / SMTP_PASS not set; skipping verification email to", escapeHtml(params.to)); return; }
  const subject = "Verify Your Entrance Pro Email Address (Expires in 24 Hours)";
  const text = "Hi " + params.name + ", verify your Entrance Pro email address (expires in 24 hours): " + params.verifyLink;
  const html = card(
    wrap("h2", "style=margin:0 0 12px;font-size:20px", "Verify your email address") +
    wrap("p", "style=margin:0 0 12px;color:#334155", "Hi " + escapeHtml(params.name) + ", please verify your email address to complete your Entrance Pro account setup. This link expires in 24 hours.") +
    btn(escapeHtml(params.verifyLink), "Verify Email") +
    wrap("p", "style=margin:16px 0 0;font-size:12px;color:#64748b", "If you did not create this account, you can safely ignore this email. Link: " + escapeHtml(params.verifyLink))
  );
  await transporter.sendMail({ from: "Entrance Pro " + String.fromCharCode(60) + process.env.SMTP_USER + String.fromCharCode(62), to: params.to, subject, text, html });
}