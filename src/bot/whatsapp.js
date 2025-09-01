const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { detectSchedulingIntent } = require('../ai/intentDetector');
const { createCalendarEvent } = require('../calendar/googleApi');
const { getUserByPhone } = require('../auth/userManager');

// Message queue for handling concurrent requests
const messageQueue = [];
let isProcessing = false;

// Cache for user authentication status
const userAuthCache = new Map();
const AUTH_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

let client;

async function initWhatsApp() {
    client = new Client({
        authStrategy: new LocalAuth(),
        puppeteer: {
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        }
    });

    client.on('qr', (qr) => {
        qrcode.generate(qr, { small: true });
        console.log('QR Code generated. Please scan to authenticate.');
    });

    client.on('ready', () => {
        console.log('WhatsApp client is ready!');
    });

    client.on('message', handleMessage);

    client.on('disconnected', (reason) => {
        console.log('Client was disconnected:', reason);
        setTimeout(() => initWhatsApp(), 5000); // Wait 5s before reconnect
    });

    await client.initialize();
}

// Process messages from queue
async function processMessageQueue() {
    if (isProcessing || messageQueue.length === 0) return;
    
    isProcessing = true;
    const message = messageQueue.shift();
    
    try {
        await processMessage(message);
    } catch (error) {
        console.error('Error processing message:', error);
    } finally {
        isProcessing = false;
        setTimeout(processMessageQueue, 100); // Process next message after 100ms
    }
}

async function handleMessage(message) {
    messageQueue.push(message);
    processMessageQueue();
}

async function processMessage(message) {
    try {
        // Ignore ALL group-related messages
        if (message.isGroupMsg) return;
        if (message.from.includes('@g.us')) return; // Group chat IDs end with @g.us
        
        // Ignore status messages and broadcasts
        if (message.isStatus) return;
        if (message.broadcast) return;
        
        // Ignore media messages for MVP
        if (message.hasMedia) return;
        
        // Extract phone number from WhatsApp ID format (12345@c.us -> 12345)
        const phoneNumber = message.from.split('@')[0];
        
        // Check if message is from authorized user
        // const ownerNumber = process.env.OWNER_PHONE_NUMBER;
        // if (phoneNumber !== ownerNumber) {
        //     console.log('Message from unauthorized number:', phoneNumber);
        //     return;
        // }

        // Check cached authentication status
        const cachedAuth = userAuthCache.get(phoneNumber);
        const now = Date.now();
        
        let user;
        if (cachedAuth && (now - cachedAuth.timestamp) < AUTH_CACHE_TTL) {
            user = cachedAuth.user;
        } else {
            user = await getUserByPhone(phoneNumber);
            if (user) {
                userAuthCache.set(phoneNumber, { user, timestamp: now });
            }
        }

        if (!user || !user.isAuthenticated) {
            const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
            const host = process.env.BASE_URL || `${protocol}://localhost:${process.env.PORT || 3000}`;
            const authUrl = `${host}/auth/google?phone=${phoneNumber}`;
            await message.reply(`🔐 Please authenticate with Google Calendar first:\n${authUrl}`);
            return;
        }

        // Detect scheduling intent
        const intentResult = await detectSchedulingIntent(message.body);
        
        if (!intentResult.isScheduling) {
            // Optional: respond to non-scheduling messages
            await message.reply('👋 I help you schedule events! Try saying something like "Meeting tomorrow at 3pm"');
            return;
        }

        // Format confirmation message
        const confirmationMsg = `📅 I detected a scheduling request:
        
**Event:** ${intentResult.title}
**Date:** ${intentResult.date}
**Time:** ${intentResult.time}
${intentResult.duration ? `**Duration:** ${intentResult.duration}` : ''}

Should I add this to your Google Calendar? Reply with *yes* or *no*`;

        await message.reply(confirmationMsg);
        
        // Store pending event for confirmation (implement this)
        // storePendingEvent(phoneNumber, intentResult);

    } catch (error) {
        console.error('Error handling message:', error);
        await message.reply('❌ Sorry, something went wrong. Please try again.');
    }
}

// Handle confirmation responses
async function handleConfirmation(message, pendingEvent) {
    const response = message.body.toLowerCase().trim();
    
    if (response === 'yes' || response === 'y') {
        try {
            const event = await createCalendarEvent(pendingEvent);
            await message.reply(`✅ Event added to your calendar!\n🔗 ${event.htmlLink}`);
        } catch (error) {
            await message.reply('❌ Failed to create calendar event. Please try again.');
        }
    } else if (response === 'no' || response === 'n') {
        await message.reply('❌ Event cancelled.');
    } else {
        await message.reply('Please reply with *yes* or *no*');
    }
}

module.exports = {
    initWhatsApp,
    client
};