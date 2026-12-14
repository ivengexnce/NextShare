require('express-async-errors');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const config = require('./config');
const logger = require('./shared/utils/logger');
const errorMiddleware = require('./shared/middleware/error.middleware');
const visitorMiddleware = require('./shared/middleware/visitor.middleware');
const botGuardMiddleware = require('./shared/middleware/botGuard.middleware');
const { generalLimiter, urlRedirectLimiter, fileDownloadLimiter } = require('./shared/middleware/rateLimit.middleware');
const ResponseFactory = require('./shared/utils/response.factory');

const urlRoutes = require('./modules/url/url.routes');
const filesRoutes = require('./modules/files/files.routes');
const textRoutes = require('./modules/text/text.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const feedbackRoutes = require('./modules/feedback/feedback.routes');
const UrlController = require('./modules/url/url.controller');
const FilesController = require('./modules/files/files.controller');

const app = express();

// Trust proxy — required for correct req.ip behind reverse proxy / load balancer
app.set('trust proxy', 1);

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            scriptSrcAttr: ["'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
        },
    },
}));

// Build explicit allowed origins list
const allowedOrigins = new Set([
    config.app.corsOrigin,
    config.app.frontendUrl,
].filter(Boolean));

if (config.app.corsOrigin && config.app.corsOrigin.includes(',')) {
    config.app.corsOrigin.split(',').map((o) => o.trim()).forEach((o) => allowedOrigins.add(o));
}

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, server-to-server, curl)
        if (!origin) return callback(null, true);
        const ok = allowedOrigins.has(origin);
        return callback(null, ok);
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-secret', 'x-delete-token', 'x-file-password'],
    credentials: false,
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use(
    morgan(config.isDev ? 'dev' : 'combined', {
        stream: { write: (msg) => logger.info(msg.trim()) },
        skip: (_req, res) => res.statusCode < 400 && !config.isDev,
    }),
);

// Block known automated vulnerability scanners and count anonymized human visitors
app.use(botGuardMiddleware);
app.use(visitorMiddleware);

app.use('/api', generalLimiter);

app.get('/', (req, res) => {
    if (req.accepts('html')) {
        return res.redirect(`${config.app.frontendUrl}/`);
    }
    return ResponseFactory.success(res, {
        name: 'NextShare API',
        status: 'online',
        health: '/health',
        frontend: config.app.frontendUrl,
    });
});

app.get('/health', (_req, res) =>
    ResponseFactory.success(res, {
        status: 'ok',
        env: config.env,
        uptime: Math.floor(process.uptime()),
    }),
);

// Redirect standalone browser/unauthorized visits on /admin away to the main landing page
app.get('/admin', (req, res, next) => {
    if (req.accepts('html') || !req.headers['x-admin-secret']) {
        return res.redirect(`${config.app.frontendUrl}/`);
    }
    next();
});

app.use('/api/urls', urlRoutes);
app.use('/api/files', filesRoutes);
app.use('/api/pastes', textRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);
app.use('/admin', adminRoutes);

app.get('/s/:code([a-zA-Z0-9-]{3,20})', urlRedirectLimiter, UrlController.redirect);
app.get('/r/:code([a-zA-Z0-9-]{3,20})', urlRedirectLimiter, UrlController.redirect);
app.get('/f/:code([a-zA-Z0-9-]{3,20})', fileDownloadLimiter, FilesController.download);
app.get('/d/:code([a-zA-Z0-9-]{3,20})', fileDownloadLimiter, FilesController.download);
app.get('/:code([a-zA-Z0-9-]{3,20})', urlRedirectLimiter, UrlController.redirect);

app.use((_req, res) =>
    res.status(404).json({ success: false, message: 'Route not found' })
);

app.use(errorMiddleware);

module.exports = app;
