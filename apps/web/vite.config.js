import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const rewriteMiddleware = (req, res, next) => {
    const [path, query] = (req.url || '').split('?');
    if (path === '/admin' || path.startsWith('/admin/')) {
        res.statusCode = 302;
        res.setHeader('Location', '/');
        res.end();
        return;
    }
    if (/^\/(app|ns-panel-8x4k|paste|p)(\/.*)?$/.test(path)) {
        req.url = '/app.html' + (query ? '?' + query : '');
    } else if (/^\/url-shortener\/?$/.test(path)) {
        req.url = '/url-shortener.html' + (query ? '?' + query : '');
    } else if (/^\/file-share\/?$/.test(path)) {
        req.url = '/file-share.html' + (query ? '?' + query : '');
    } else if (/^\/code-paste\/?$/.test(path)) {
        req.url = '/code-paste.html' + (query ? '?' + query : '');
    } else if (/^\/safety\/?$/.test(path)) {
        req.url = '/safety.html';
    } else if (/^\/privacy\/?$/.test(path)) {
        req.url = '/privacy.html';
    } else if (/^\/terms\/?$/.test(path)) {
        req.url = '/terms.html';
    }
    next();
};

export default defineConfig({
    root: resolve(__dirname),
    plugins: [
        {
            name: 'multi-page-rewrites',
            configureServer(server) {
                server.middlewares.use(rewriteMiddleware);
            },
            configurePreviewServer(server) {
                server.middlewares.use(rewriteMiddleware);
            },
        },
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico'],
            manifest: {
                name: 'NextShare',
                short_name: 'NextShare',
                description: 'URL shortener, file sharing & code paste — works offline',
                theme_color: '#0C0B0A',
                background_color: '#0C0B0A',
                display: 'standalone',
                icons: [
                    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
                navigateFallback: null,
                navigateFallbackDenylist: [
                    /^\/s\/.*/,
                    /^\/r\/.*/,
                    /^\/f\/.*/,
                    /^\/d\/.*/,
                    /^\/api\/.*/,
                    /^\/admin.*/,
                    /^\/ns-panel-8x4k.*/,
                    /^\/p\/.*/,
                    /^\/paste\/.*/,
                    /^\/privacy\/.*/,
                    /^\/terms\/.*/,
                ],
                skipWaiting: true,
                clientsClaim: true,
                runtimeCaching: [{
                    urlPattern: /^https?:\/\/.*\/api\/.*/i,
                    handler: 'NetworkFirst',
                    options: {
                        cacheName: 'api-cache',
                        expiration: { maxEntries: 50, maxAgeSeconds: 300 },
                        networkTimeoutSeconds: 4,
                    },
                }],
            },
        }),
    ],
    build: {
        rollupOptions: {
            input: {
                app: resolve(__dirname, 'app.html'),
                landing: resolve(__dirname, 'index.html'),
                urlShortener: resolve(__dirname, 'url-shortener.html'),
                fileShare: resolve(__dirname, 'file-share.html'),
                codePaste: resolve(__dirname, 'code-paste.html'),
                safety: resolve(__dirname, 'safety.html'),
                privacy: resolve(__dirname, 'privacy.html'),
                terms: resolve(__dirname, 'terms.html'),
            },
        },
    },
    server: {
        port: 5173,
        proxy: {
            '/api': { target: 'http://localhost:3001', changeOrigin: true },
            '/s/': { target: 'http://localhost:3001', changeOrigin: true },
            '/r/': { target: 'http://localhost:3001', changeOrigin: true },
            '/f/': { target: 'http://localhost:3001', changeOrigin: true },
            '/d/': { target: 'http://localhost:3001', changeOrigin: true },
        },
    },
});
