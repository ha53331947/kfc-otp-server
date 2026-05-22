const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json());
app.use(cors());

const port = process.env.PORT || 3000;

// ✅ DETAILED SUPABASE CONFIGURATION (ADDED)
const SUPABASE_URL = 'https://edirqbccebnwrjpgsxsv.supabase.co'; 
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkaXJxYmNjZWJud3JqcGdzeHN2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcyODczNDEsImV4cCI6MjA5Mjg2MzM0MX0.cvUNehWxKRxqhSphd0V_hCI8NGnP1cWTWgFJQ4d61lI'; 
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// WhatsApp Bot Initialize karna
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { 
        args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    }
});

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('👉 APNE WHATSAPP SE YEH QR CODE SCAN KAREIN!');
});

client.on('ready', () => {
    console.log('✅ WhatsApp Bot Ready Hai! Ab OTP messages ja sakte hain.');
});

// 1. App se OTP bhejne ka API Endpoint
app.post('/send-otp', async (req, res) => {
    const { whatsappNumber, otpCode } = req.body;
    
    console.log(`📩 Request Aayi Hai -> Number: ${whatsappNumber}, OTP: ${otpCode}`);
    
    try {
        const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
        const formattedNumber = `${cleanNumber}@c.us`;
        
        console.log(`🎯 Formatting Ke Baad Number: ${formattedNumber}`);
        
        const message = `*KFC Verification*\n\nHi! Your 6-digit OTP code is: *${otpCode}*.\nDo not share this code with anyone.`;
        
        await client.sendMessage(formattedNumber, message);
        
        console.log(`🚀 Message successfully sent to: ${formattedNumber}`);
        res.status(200).json({ success: true, message: 'OTP Sent Successfully!' });
    } catch (error) {
        console.error("❌ Message bhejne mein error aaya:", error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 2. ✅ FIXED DYNAMIC ENDPOINT: Profiles Table Mein Data Insert Karne Ke Liye
app.post('/save-profile', async (req, res) => {
    const { userId, whatsappNumber } = req.body;

    console.log(`📥 Profile Save Request Received -> UserID: ${userId}, Number: ${whatsappNumber}`);

    if (!userId || !whatsappNumber) {
        return res.status(400).json({ success: false, error: 'userId and whatsappNumber are required!' });
    }

    try {
        // .select() lagaya taake query empty return par crash na ho aur proper array generate kare
        const { data, error } = await supabase
            .from('profiles')
            .upsert([
                { 
                    id: userId, 
                    whatsapp_number: whatsappNumber 
                }
            ])
            .select();

        if (error) {
            throw error;
        }

        console.log(`✅ Table Updated Successfully for ID: ${userId}`);
        res.status(200).json({ success: true, message: 'Profile saved in database successfully!' });
    } catch (error) {
        console.error("❌ DB Insert Error:", error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

client.initialize();
app.listen(port, () => console.log(`🚀 Server started on port ${port}`));