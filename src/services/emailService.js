const nodemailer = require('nodemailer');
const AppError = require('../utils/AppError');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false, // Use STARTTLS
            family: 4,     // Force IPv4 as cloud hosts often have broken IPv6 routing
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
            connectionTimeout: 10000, // 10s timeout
            greetingTimeout: 5000,    // 5s timeout
        });

        // Verify connection configuration on startup
        this.transporter.verify((error, success) => {
            if (error) {
                console.error('❌ SMTP Connection Error:', error.message);
                if (error.code === 'ETIMEDOUT') {
                    console.error('   Hint: The connection timed out. This usually means the port (587) is blocked by your provider (Railway).');
                }
            } else {
                console.log('✅ SMTP Server is ready to take our messages');
            }
        });
    }

    /**
     * Send OTP Verification Email
     * @param {string} toEmail 
     * @param {string} otpCode 
     */
    async sendOtpEmail(toEmail, otpCode) {
        const mailOptions = {
            from: `"HexaAcademy" <${process.env.SMTP_USER}>`,
            to: toEmail,
            subject: 'Verify your HexaAcademy Account',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <h1 style="color: #6366f1; margin: 0;">HexaAcademy</h1>
                        <p style="color: #6b7280; font-size: 14px;">Master STEM with Gamification</p>
                    </div>
                    <div style="background-color: #f9fafb; padding: 30px; border-radius: 8px; text-align: center;">
                        <h2 style="color: #111827; margin-top: 0;">Email Verification</h2>
                        <p style="color: #4b5563; font-size: 16px;">Please use theFollowing code to verify your account registration:</p>
                        <div style="font-size: 32px; font-weight: bold; color: #6366f1; letter-spacing: 5px; margin: 30px 0; padding: 10px; border: 2px dashed #6366f1; display: inline-block;">
                            ${otpCode}
                        </div>
                        <p style="color: #9ca3af; font-size: 12px; margin-bottom: 0;">This code will expire in 10 minutes.</p>
                    </div>
                    <div style="margin-top: 20px; text-align: center; color: #9ca3af; font-size: 12px;">
                        <p>If you didn't request this code, please ignore this email.</p>
                        <p>&copy; 2026 HexaAcademy. All rights reserved.</p>
                    </div>
                </div>
            `,
        };

        try {
            await this.transporter.sendMail(mailOptions);
        } catch (error) {
            console.error('❌ Error sending OTP email:', {
                code: error.code,
                command: error.command,
                message: error.message
            });
            // Throw AppError so it passes through the production error handler
            throw new AppError(`Failed to send verification email (${error.code || 'UNKNOWN_ERROR'}). Please try again later.`, 500);
        }
    }
}

module.exports = EmailService;
