import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,        // STARTTLS
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send a password-reset email to the user.
 * The link points to the frontend reset-password page with the token.
 */
export async function sendPasswordResetEmail(
  to: string,
  token: string,
): Promise<void> {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const resetLink = `${frontendUrl}/reset-password?token=${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Password Reset Request',
    text: `You requested a password reset.\n\nClick the link below (valid for 1 hour):\n${resetLink}\n\nIf you did not request this, please ignore this email.`,
    html: `
      <h2>Password Reset</h2>
      <p>You requested a password reset. Click the button below (valid for <strong>1 hour</strong>):</p>
      <a href="${resetLink}" style="
        display:inline-block;
        padding:12px 24px;
        background:#4F46E5;
        color:#fff;
        text-decoration:none;
        border-radius:6px;
        font-weight:600;
      ">Reset Password</a>
      <p style="margin-top:16px;color:#6b7280;font-size:14px;">
        If you did not request this, you can safely ignore this email.
      </p>
    `,
  });
}
