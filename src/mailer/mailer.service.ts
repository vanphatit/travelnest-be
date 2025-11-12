import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
    private transporter: nodemailer.Transporter | null = null;

    constructor() {
        const host = process.env.SMTP_HOST;
        if (host) {
            console.log(`📧 Configuring SMTP with host: ${host}`);
            this.transporter = nodemailer.createTransport({
                host,
                port: Number(process.env.SMTP_PORT ?? 587),
                secure: process.env.SMTP_SECURE === 'true',
                auth: process.env.SMTP_USER
                    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
                    : undefined,
            });
        } else {
            console.log('📧 SMTP not configured - verification links will be logged to console');
        }
    }

    async sendVerification(email: string, token: string) {
        const verifyUrl = `${process.env.BACKEND_URL ?? 'http://localhost:9091'}/auth/verify?token=${token}`;
        const text = `Please verify your email by visiting: ${verifyUrl}`;

        if (!this.transporter) {
            // In dev, just log the link so developer can copy it
            // In production, configure SMTP and this will send real emails
            console.log('🔗 EMAIL VERIFICATION LINK:');
            console.log(`📧 To: ${email}`);
            console.log(`🔗 Link: ${verifyUrl}`);
            console.log('');
            return;
        }

        try {
            const info = await this.transporter.sendMail({
                to: email,
                from: `TravelNest <${process.env.EMAIL_FROM ?? 'no-reply@travelnest.com'}>`,
                replyTo: process.env.EMAIL_FROM ?? 'no-reply@travelnest.com',
                subject: 'Verify your TravelNest account',
                text,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Welcome to TravelNest!</h2>
            <p>Please verify your email address to complete your registration.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verifyUrl}" 
                 style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Verify Email Address
              </a>
            </div>
            <p><small>If the button doesn't work, copy and paste this link: ${verifyUrl}</small></p>
            <p><small>This link will expire in 24 hours.</small></p>
          </div>
        `,
            });
            console.log(`✅ Verification email sent to ${email}: ${info.messageId}`);
        } catch (error) {
            console.error('❌ Failed to send email:', error);
            // Fallback to console log if email fails
            console.log('🔗 FALLBACK - EMAIL VERIFICATION LINK:');
            console.log(`📧 To: ${email}`);
            console.log(`🔗 Link: ${verifyUrl}`);
        }
    }
}
