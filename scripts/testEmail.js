/**
 * Standalone script to test Resend API connection.
 * Run with: node server/scripts/testEmail.js <target_email>
 */
require('dotenv').config();
const { Resend } = require('resend');

const email = process.argv[2] || 'delivered@resend.dev';
const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
    console.error('❌ Error: RESEND_API_KEY not found in environment.');
    process.exit(1);
}

const resend = new Resend(apiKey);

async function testEmail() {
    console.log(`🔍 Testing Resend connection for account with API Key...`);

    try {
        const { data, error } = await resend.emails.send({
            from: 'HexaAcademy <onboarding@resend.dev>',
            to: email,
            subject: 'Resend Production Test',
            text: 'If you are reading this, your Resend API configuration is working!',
        });

        if (error) {
            console.error('❌ Resend API Error:', error);
            return;
        }

        console.log(`✅ Success! ID: ${data.id}`);
        console.log(`🚀 Test email sent successfully to ${email}`);
    } catch (err) {
        console.error('❌ Unexpected error:', err);
    }
}

testEmail();
