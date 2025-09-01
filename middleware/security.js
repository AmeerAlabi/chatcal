const rateLimit = require('express-rate-limit');
const { verifyToken } = require('../src/auth/oauth');

function setupSecurityMiddleware(app) {
    // Rate limiting
    const limiter = rateLimit({
        windowMs: 60 * 1000, // 1 minute
        max: 10, // 10 requests per minute
        message: 'Too many requests, please try again later.'
    });

    // Apply rate limiting to all routes
    app.use(limiter);

    // Security headers
    app.use((req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('X-XSS-Protection', '1; mode=block');
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        next();
    });

    // JWT Authentication middleware
    app.use('/api', async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return res.status(401).json({ error: 'No token provided' });
            }

            const token = authHeader.split(' ')[1];
            const user = await verifyToken(token);
            req.user = user;
            next();
        } catch (error) {
            return res.status(401).json({ error: 'Invalid token' });
        }
    });

    // Input validation middleware
    app.use(require('express').json({
        limit: '10kb',
        verify: (req, res, buf) => {
            try {
                JSON.parse(buf);
            } catch (e) {
                res.status(400).json({ error: 'Invalid JSON' });
            }
        }
    }));

    // Error handling middleware
    app.use((err, req, res, next) => {
        console.error(err.stack);
        res.status(500).json({
            error: 'Internal server error',
            message: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    });
}

module.exports = {
    setupSecurityMiddleware
};