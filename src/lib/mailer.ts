import nodemailer from "nodemailer";

function escapeHtml(value: unknown): string { return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}

export async function sendGoogleAuthEmail(params: { to: string; name: string; isNewUser: boolean; appOrigin: string }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[mailer] SMTP_USER / SMTP_PASS not set; skipping email to", escapeHtml(params.to));
    return;
  }
  const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const subject = params.isNewUser ? "Welcome to Entrance Pro — Your Engineering Exam Prep Account is Active" : "Entrance Pro — New Sign-In with Google";
  const html = '<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px">' + '<h2>' + (params.isNewUser ? 'Welcome to Entrance Pro, ' + escapeHtml(params.name) + '!' : 'Hi ' + escapeHtml(params.name) + ',') + '</h2>' + '<p>' + (params.isNewUser ? 'Your Entrance Pro account has been created via Google Sign-In. You now have full access to official syllabi, CBT mock tests, and your Mistake Notebook across all 7 engineering entrance exams.' : 'You signed in to Entrance Pro using your Gmail account (<strong>' + escapeHtml(params.to) + '</strong>) on <strong>' + timestamp + ' IST</strong>.') + '</p>' + '<a href="' + escapeHtml(params.appOrigin) + '/dashboard" style="display:inline-block;margin-top:12px;padding:10px 20px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px">Go to Dashboard</a>' + '</div>';
  await transporter.sendMail({ from: '"Entrance Pro" <' + process.env.SMTP_USER + '>', to: escapeHtml(params.to), subject, html });
}
