import nodemailer from 'nodemailer';
import logger from '../utils/logger';

// Setup email configuration
const host = process.env.NODEMAILER_HOST || 'smtp.gmail.com';
const port = parseInt(process.env.NODEMAILER_PORT || '587', 10);
const emailUser = process.env.NODEMAILER_EMAIL;
const emailPassword = process.env.NODEMAILER_PASSWORD;
const fromEmail = process.env.FROM_EMAIL || 'noreply@skillbridge.app';
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

let transporter: nodemailer.Transporter | null = null;

if (emailUser && emailPassword) {
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for other ports
    auth: {
      user: emailUser,
      password: emailPassword,
    },
  });
  logger.info('Nodemailer SMTP Transporter configured.');
} else {
  logger.warn('SMTP Credentials missing. EmailService initialized in mockup local-logging mode.');
}

const sendMailMock = async (options: nodemailer.SendMailOptions) => {
  logger.info(`
================= MOCK EMAIL TRIGGERED =================
TO: ${options.to}
SUBJECT: ${options.subject}
BODY (HTML preview):
${options.html}
=========================================================
  `);
  return { messageId: 'mock-id-' + Math.random().toString(36).substring(7) };
};

export const emailService = {
  sendEmail: async (to: string, subject: string, html: string) => {
    try {
      if (transporter) {
        const info = await transporter.sendMail({
          from: `"SkillBridge" <${fromEmail}>`,
          to,
          subject,
          html,
        });
        logger.info(`Email successfully sent to ${to}, ID: ${info.messageId}`);
        return info;
      } else {
        return await sendMailMock({ to, subject, html });
      }
    } catch (error) {
      logger.error(`Error sending email to ${to}: ${error.message}`);
      return await sendMailMock({ to, subject, html });
    }
  },

  // 1. Welcome + Email Verification
  sendVerificationEmail: async (to: string, fullName: string, token: string) => {
    const link = `${frontendUrl}/verify-email?token=${token}`;
    const subject = 'Welcome to SkillBridge! Verify your email';
    const html = `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #f1f5f9; border-radius: 16px; background-color: #ffffff;">
        <h2 style="color: #6366F1; margin-bottom: 16px;">Welcome to SkillBridge, ${fullName}! 🚀</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          We are thrilled to welcome you to our peer-to-peer learning community! List your skills, discover compatible partners, trade knowledge, and expand your horizons—all without spending a single cent.
        </p>
        <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
          To complete your signup and activate your initial 100 free credits, please verify your email address by clicking the button below:
        </p>
        <div style="text-align: center; margin-bottom: 28px;">
          <a href="${link}" style="background-color: #6366F1; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block;">Verify Email Address</a>
        </div>
        <p style="color: #94A3B8; font-size: 12px; line-height: 1.5; border-top: 1px solid #f1f5f9; padding-top: 16px;">
          If the button above does not work, copy and paste this URL into your browser: <br/>
          <a href="${link}" style="color: #6366F1;">${link}</a>
        </p>
        <p style="color: #94A3B8; font-size: 12px; margin-top: 16px;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `;
    return emailService.sendEmail(to, subject, html);
  },

  // 2. Password Reset OTP
  sendResetOtpEmail: async (to: string, otp: string) => {
    const subject = 'Your SkillBridge password reset code';
    const html = `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #f1f5f9; border-radius: 16px; background-color: #ffffff;">
        <h2 style="color: #8B5CF6; margin-bottom: 16px;">Reset Your Password 🔑</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          We received a request to reset your SkillBridge password. Use the following 6-digit OTP code to complete the verification:
        </p>
        <div style="background-color: #f8fafc; border: 1px dashed #e2e8f0; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="font-family: 'JetBrains Mono', monospace; font-size: 36px; font-weight: 700; letter-spacing: 6px; color: #8B5CF6;">${otp}</span>
        </div>
        <p style="color: #ef4444; font-size: 14px; font-weight: 500;">
          This OTP code is valid for exactly 10 minutes and can only be used once.
        </p>
        <p style="color: #94A3B8; font-size: 12px; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
          If you did not make this request, please change your password immediately or contact our support team.
        </p>
      </div>
    `;
    return emailService.sendEmail(to, subject, html);
  },

  // 3. Session Request Received
  sendSessionRequestEmail: async (to: string, teacherName: string, learnerName: string, skillName: string, dateStr: string) => {
    const subject = `${learnerName} wants to learn ${skillName} from you!`;
    const link = `${frontendUrl}/sessions`;
    const html = `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #f1f5f9; border-radius: 16px; background-color: #ffffff;">
        <h2 style="color: #6366F1; margin-bottom: 16px;">New Booking Request received! 📅</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Hi ${teacherName},
        </p>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          <strong>${learnerName}</strong> has sent you a booking request to learn <strong>${skillName}</strong> from you!
        </p>
        <div style="background-color: #f8fafc; border-left: 4px solid #6366F1; padding: 16px; margin: 24px 0; border-radius: 4px;">
          <p style="margin: 0; color: #0F172A; font-weight: 600;">Proposed Session Details:</p>
          <p style="margin: 4px 0 0 0; color: #475569;">Date & Time: ${dateStr}</p>
          <p style="margin: 4px 0 0 0; color: #475569;">Duration: 60 Minutes</p>
          <p style="margin: 4px 0 0 0; color: #f59e0b; font-weight: 500;">Credits to Earn: +50 credits</p>
        </div>
        <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
          Please log in to your dashboard to Accept or Decline this request.
        </p>
        <div style="text-align: center; margin-bottom: 28px;">
          <a href="${link}" style="background-color: #6366F1; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block;">Manage Bookings</a>
        </div>
      </div>
    `;
    return emailService.sendEmail(to, subject, html);
  },

  // 4. Session Confirmed
  sendSessionConfirmedEmail: async (to: string, learnerName: string, teacherName: string, skillName: string, dateStr: string, sessionRoomId: string) => {
    const subject = 'Your session is confirmed! 🎉';
    const link = `${frontendUrl}/session-room/${sessionRoomId}`;
    const html = `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #f1f5f9; border-radius: 16px; background-color: #ffffff;">
        <h2 style="color: #10B981; margin-bottom: 16px;">Booking Confirmed! 🎉</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Hi ${learnerName},
        </p>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Great news! <strong>${teacherName}</strong> has accepted your request to teach you <strong>${skillName}</strong>. Your session is now confirmed!
        </p>
        <div style="background-color: #f8fafc; border-left: 4px solid #10B981; padding: 16px; margin: 24px 0; border-radius: 4px;">
          <p style="margin: 0; color: #0F172A; font-weight: 600;">Confirmed Session Details:</p>
          <p style="margin: 4px 0 0 0; color: #475569;">Teacher: ${teacherName}</p>
          <p style="margin: 4px 0 0 0; color: #475569;">Date & Time: ${dateStr}</p>
          <p style="margin: 4px 0 0 0; color: #475569;">Duration: 60 Minutes</p>
          <p style="margin: 4px 0 0 0; color: #ef4444; font-weight: 500;">Credits Escrowed: -50 credits</p>
        </div>
        <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
          You can join the live call directly from your workspace 15 minutes before the session starts:
        </p>
        <div style="text-align: center; margin-bottom: 28px;">
          <a href="${link}" style="background-color: #10B981; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block;">Join Live Session Room</a>
        </div>
      </div>
    `;
    return emailService.sendEmail(to, subject, html);
  },

  // 5. Session Reminder
  sendSessionReminderEmail: async (to: string, userName: string, partnerName: string, skillName: string, role: 'teacher' | 'learner', dateStr: string, sessionRoomId: string) => {
    const subject = 'Your session starts in 1 hour!';
    const link = `${frontendUrl}/session-room/${sessionRoomId}`;
    const html = `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #f1f5f9; border-radius: 16px; background-color: #ffffff;">
        <h2 style="color: #F59E0B; margin-bottom: 16px;">Starts in 1 Hour! ⏰</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Hi ${userName},
        </p>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          This is a friendly reminder that you have a scheduled session in 1 hour to ${role === 'teacher' ? 'teach' : 'learn'} <strong>${skillName}</strong> ${role === 'teacher' ? 'to' : 'from'} <strong>${partnerName}</strong>.
        </p>
        <div style="background-color: #f8fafc; padding: 16px; margin: 24px 0; border-radius: 12px; border: 1px solid #e2e8f0;">
          <p style="margin: 0; color: #475569;">Time: ${dateStr}</p>
          <p style="margin: 4px 0 0 0; color: #475569;">Duration: 60 Minutes</p>
        </div>
        <div style="text-align: center; margin-bottom: 28px;">
          <a href="${link}" style="background-color: #F59E0B; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block;">Go to Session Room</a>
        </div>
      </div>
    `;
    return emailService.sendEmail(to, subject, html);
  },

  // 6. Credits Received
  sendCreditsReceivedEmail: async (to: string, fullName: string, amount: number, reason: string, newBalance: number) => {
    const subject = `+${amount} credits added to your wallet!`;
    const link = `${frontendUrl}/wallet`;
    const html = `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #f1f5f9; border-radius: 16px; background-color: #ffffff;">
        <h2 style="color: #F59E0B; margin-bottom: 16px;">Credits Received! 🪙</h2>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Hi ${fullName},
        </p>
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Great news! You have just earned/received **${amount}** credits.
        </p>
        <div style="background-color: #fffbeb; border: 1px solid #fef3c7; padding: 16px; margin: 24px 0; border-radius: 12px; text-align: center;">
          <p style="margin: 0; font-size: 14px; color: #b45309; font-weight: 500;">Reason: ${reason}</p>
          <p style="margin: 8px 0 0 0; font-size: 28px; color: #d97706; font-weight: 700;">+${amount} Credits</p>
          <p style="margin: 4px 0 0 0; font-size: 14px; color: #78350f;">New Wallet Balance: ${newBalance} credits</p>
        </div>
        <div style="text-align: center; margin-bottom: 28px;">
          <a href="${link}" style="background-color: #F59E0B; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block;">View Wallet Ledger</a>
        </div>
      </div>
    `;
    return emailService.sendEmail(to, subject, html);
  },
};

export default emailService;
export { emailService as EmailService };
