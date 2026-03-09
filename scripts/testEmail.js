/**
 * Standalone script to test SMTP connection in any environment.
 * Run with: node server/scripts/testEmail.js <target_email>
 */
require('dotenv').config();
const nodemailer = require('nodemailer');

const email = process.argv[2] || process.env.SMTP_USER;

if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('❌ Error: SMTP_USER or SMTP_PASS not found in environment.');
    process.exit(1);
}

console.log(`🔍 Testing SMTP connection to smtp.gmail.com:587 for ${process.env.SMTP_USER}...`);

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

transporter.verify(async (error, success) => {
    if (error) {
        console.error('❌ Connection Failed:', error);
        return;
    }
    console.log('✅ Connection Successful! Sending test email...');

    try {
        await transporter.sendMail({
            from: `"HexaAcademy Test" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'SMTP Production Test',
            text: 'If you are reading this, your production SMTP configuration is working!',
        });
        console.log(`🚀 Test email sent successfully to ${email}`);
    } catch (err) {
        console.error('❌ Failed to send test email:', err);
    }
});
