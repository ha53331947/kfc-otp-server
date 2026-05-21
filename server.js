const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const port = process.env.PORT || 3000;

// WhatsApp Bot Initialize karna
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { 
        args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    }
});

// Jab server chale, terminal mein QR Code dikhana
client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('👉 APNE WHATSAPP SE YEH QR CODE SCAN KAREIN!');
});

// Jab login ho jaye
client.on('ready', () => {
    console.log('✅ WhatsApp Bot Ready Hai! Ab OTP messages ja sakte hain.');
});

// App se OTP bhejne ka API Endpoint
app.post('/send-otp', async (req, res) => {
    const { whatsappNumber, otpCode } = req.body;
    
    console.log(`📩 Request Aayi Hai -> Number: ${whatsappNumber}, OTP: ${otpCode}`);
    
    try {
        // 🔥 FIX: Sirf numbers rakho, baki sub (+, spaces, special chars) khatam kar do
        const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
        const formattedNumber = `${cleanNumber}@c.us`;
        
        console.log(`🎯 Formatting Ke Baad Number: ${formattedNumber}`);
        
        const message = `*KFC Verification*\n\nHi! Your 6-digit OTP code is: *${otpCode}*.\nDo not share this code with anyone.`;
        
        // Message bhejna
        await client.sendMessage(formattedNumber, message);
        
        console.log(`🚀 Message successfully sent to: ${formattedNumber}`);
        res.status(200).json({ success: true, message: 'OTP Sent Successfully!' });
    } catch (error) {
        console.error("❌ Message bhejne mein error aaya:", error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

client.initialize();
app.listen(port, () => console.log(`🚀 Server started on port ${port}`));