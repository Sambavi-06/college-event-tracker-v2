const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Allow frontend to access backend
app.use(express.json()); // Parse JSON bodies

// -----------------------------------------------------------------------------
// API Endpoint: Send OTP (Using Ethereal Email)
// -----------------------------------------------------------------------------
app.post('/send-otp', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: 'Email is required' });
    }

    try {
        // 1. Create a Test Account (Ethereal)
        // This creates a temporary email account automatically for every request (or you could reuse one)
        const testAccount = await nodemailer.createTestAccount();

        // 2. Create Transporter
        const transporter = nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });

        // 3. Generate Mock OTP
        const otp = Math.floor(1000 + Math.random() * 9000).toString();

        // 4. Send Email
        const info = await transporter.sendMail({
            from: '"College Crypto Team" <security@example.com>', // Sender address
            to: email, // Receiver address
            subject: "Password Reset OTP", // Subject line
            text: `Your Verification Code is: ${otp}`, // Plain text body
            html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd;">
          <h2 style="color: #4CAF50;">Password Reset</h2>
          <p>You requested a password reset. Use the code below:</p>
          <h1 style="background: #eee; padding: 10px; width: fit-content;">${otp}</h1>
          <p style="font-size: small; color: #777;">This is a demo email sent via Ethereal.</p>
        </div>
      `,
        });

        // 5. Log the Preview URL (IMPORTANT for Demo)
        const previewUrl = nodemailer.getTestMessageUrl(info);
        console.log('--------------------------------------------------');
        console.log(`[EMAIL SENT] To: ${email} | OTP: ${otp}`);
        console.log(`[PREVIEW URL] Click here to view email: ${previewUrl}`);
        console.log('--------------------------------------------------');

        // 6. Respond to Frontend
        // We confirm success and send back the OTP (for demo convenience)
        res.status(200).json({
            success: true,
            message: 'OTP sent! Check server console for preview link.',
            otp: otp
        });

    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send OTP via Ethereal',
            error: error.message
        });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
    console.log('Ready to send OTP emails using Ethereal (No setup needed!)');
});
