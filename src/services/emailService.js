const { Resend } = require('resend');
const AppError = require('../utils/AppError');

class EmailService {
    constructor() {
        if (!process.env.RESEND_API_KEY) {
            console.warn('⚠️ RESEND_API_KEY is missing. Email service will not work in production.');
        }
        this.resend = new Resend(process.env.RESEND_API_KEY);
    }

    /**
     * Send OTP Verification Email
     * @param {string} toEmail 
     * @param {string} otpCode 
     */
    async sendOtpEmail(toEmail, otpCode) {
        try {
            const { data, error } = await this.resend.emails.send({
                from: 'HexaAcademy <onboarding@resend.dev>', // Default for unverified domains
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
                            <p style="color: #4b5563; font-size: 16px;">Please use the following code to verify your account registration:</p>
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
            });

            if (error) {
                console.error('❌ Resend API Error:', error);
                throw new AppError(`Failed to send verification email: ${error.message}`, 500);
            }

            console.log('🚀 OTP Email sent successfully via Resend:', data.id);
        } catch (error) {
            console.error('❌ Error sending OTP email:', error);
            throw new AppError(`Failed to send verification email. Please try again later.`, 500);
        }
    }
}

module.exports = EmailService;
