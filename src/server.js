require('dotenv').config();
const express = require('express');
const passport = require('passport');
const net = require('net');
const { initWhatsApp } = require('./bot/whatsapp');
const { setupGoogleAuth } = require('./auth/oauth');
const { setupSecurityMiddleware } = require('../middleware/security');

const app = express();
const BASE_PORT = process.env.PORT || 3000;

// Check if port is in use
async function findAvailablePort(startPort) {
    const isPortAvailable = (port) => {
        return new Promise((resolve) => {
            const server = net.createServer()
                .once('error', () => resolve(false))
                .once('listening', () => {
                    server.close();
                    resolve(true);
                })
                .listen(port);
        });
    };

    let port = startPort;
    while (!(await isPortAvailable(port))) {
        port++;
        if (port - startPort > 10) {
            throw new Error('No available ports found');
        }
    }
    return port;
}

// Security middleware setup
setupSecurityMiddleware(app);

// Passport configuration
app.use(passport.initialize());
setupGoogleAuth();

// Initialize WhatsApp client
initWhatsApp().catch(err => {
    console.error('Failed to initialize WhatsApp client:', err);
    process.exit(1);
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// Start server
findAvailablePort(BASE_PORT).then(port => {
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
}).catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('Received SIGTERM. Performing graceful shutdown...');
    process.exit(0);
});