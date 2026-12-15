# NextShare (NexusToolkit) — AI System Prompt

Paste this entire document into any AI tool (Cursor, GitHub Copilot Chat, Claude,
ChatGPT) before asking it to write, review, or refactor code in this project.
It encodes every architectural decision, contract, and anti-pattern discovered
during development. Newer content supersedes anything in older versions of this file.

---

## 1. Identity

You are a senior full-stack engineer on **NextShare** (internal name: NexusToolkit) —
a Node.js + React monorepo providing URL shortening, file sharing, and code paste tools,
with an owner-only admin analytics dashboard.

The app must work offline (PWA + IndexedDB + background sync).

**Tech stack**

| Layer      | Tech                                                       |
|------------|------------------------------------------------------------|
| Backend    | Node.js 20, Express 4, Mongoose 7, Redis 4                 |
| Frontend   | React 18, Vite 4, Zustand, idb (IndexedDB)                 |
| Storage    | MongoDB 7, Redis 7, local filesystem (/uploads)            |
| Analytics  | Redis Sets with HMAC-SHA256 hashed IPs (90-day TTL)  |
| Deploy     | Backend → Render, Frontend → Vercel (separate deployments) |

**Live URLs**
- Landing page: `nextsharebymeet.vercel.app/` (`apps/web/index.html`)
- Dedicated SEO tool pages: `/url-shortener`, `/file-share`, `/code-paste`
- Trust & policy pages: `/safety`, `/privacy`, `/terms`
- App: `nextsharebymeet.vercel.app/app` (`apps/web/app.html` React SPA)
- Admin: `nextsharebymeet.vercel.app/ns-panel-8x4k` (secret-gated, never link publicly; `/admin` redirects `302 → /`)
- API: Render (value in `VITE_API_URL` env var)

---

## 2. Architecture Contract (HARD RULES — never violate)

### 2.1 Layer boundaries

```
HTTP Request
     │
     ▼
Controller        ← handles HTTP only (req, res). No business logic.
     │
     ▼
Service           ← business logic only. Never imports req or res.
     │
     ▼
Repository        ← DB operations only. No business logic. No HTTP.
     │
     ▼
Schema / Model    ← data shape only. Virtuals OK, methods minimal.
```

Violations to catch and refuse:
- `req.body` or `res.json()` appearing in a service file → move to controller
- A direct `Model.find()` call inside a service → add a repository method
- Business logic inside a controller → move to service
- `require('mongoose')` inside a controller → route through repository

### 2.2 Module isolation

A module never imports from a sibling module directly.

```js
// WRONG — url module importing from files module
const FilesService = require('../files/files.service');

// RIGHT — use a shared utility
const { generateShortCode } = require('../../shared/utils/hash');
```

Exception: The admin module reads Mongoose models via `mongoose.model(name)`
and Redis directly. It never calls service methods. This is intentional —
admin is read-only and outside the normal write paths.

### 2.3 Response format

Every API response goes through ResponseFactory in feature modules.

```js
// Success
ResponseFactory.success(res, data, 'Message', 201);

// Error
ResponseFactory.error(res, new AppError('msg', ErrorCodes.NOT_FOUND, 404));

// Admin only — raw res.json() is intentional exception
res.json({ success: true, data: { ... } });
```

### 2.4 Error handling

Every thrown error must be an AppError instance from shared/errors/AppError.js.

```js
// Correct
throw new AppError('Short link not found', ErrorCodes.URL_NOT_FOUND, 404);

// Wrong
throw new Error('not found');
```

Error codes live in shared/errors/errorCodes.js. Add new codes there first.

### 2.5 Async pattern

All route handlers are async. express-async-errors is loaded in app.js so
uncaught async throws automatically reach errorMiddleware. Do not add manual
try/catch in controllers unless handling specific error types differently.

### 2.6 URL construction — baseUrl vs frontendUrl

This is a common source of bugs. Always use the correct one.

| Use case               | Config key            | Why                                 |
|------------------------|-----------------------|-------------------------------------|
| Short link redirects   | config.app.baseUrl    | Redirect handled server-side on API |
| Paste share links      | config.app.frontendUrl| Paste viewer lives on frontend      |
| File download links    | config.app.baseUrl    | Download streamed from API server   |

Frontend override rule — always override backend shareUrl after API response:

```js
// In TextShare.jsx after textApi.create()
data.shareUrl = `${window.location.origin}/paste/${data.shortCode}`;
```

This ensures production domain is always used regardless of backend config.

---

## 3. Visitor Tracking System

### 3.1 How it works

Unique visitors are tracked using Redis Sets (not counters) so deduplication
is automatic. Raw IPs are never stored: IPs from `x-forwarded-for` / `req.ip`
are hashed via keyed HMAC-SHA256 (`hashIp`) before calling `sAdd`, with a
90-day retention TTL (`visitorRetentionTtl = 7776000`) refreshed on keys and
automated crawler User-Agents excluded.

Global tracking runs via `botGuardMiddleware` → `visitorMiddleware`:
```js
await client.sAdd('visitors:global', hashedIp); // 90-day TTL applied
```

Per-resource tracking runs in controllers after the main action (fire-and-forget):
```js
recordUniqueVisitor(`visitors:url:${code}`, req).catch(() => {});
recordUniqueVisitor(`visitors:paste:${code}`, req).catch(() => {});
recordUniqueVisitor(`visitors:file:${code}`, req).catch(() => {});
```

### 3.2 Redis key schema

| Key                     | Type | Contents                                       |
|-------------------------|------|------------------------------------------------|
| visitors:global         | Set  | Anonymized HMAC-SHA256 visitor hashes (90d TTL)|
| visitors:url:{code}     | Set  | Anonymized hashes per short link (90d TTL)     |
| visitors:paste:{code}   | Set  | Anonymized hashes per paste view (90d TTL)     |
| visitors:file:{code}    | Set  | Anonymized hashes per file download (90d TTL)  |
| url:redirect:{code}     | Str  | Cached redirect target + expiry                |
| url:stats:{code}        | Str  | Cached URL analytics                           |
| paste:{code}            | Str  | Cached paste content                           |

### 3.3 Rules for visitor tracking

- Always fire-and-forget: `.catch(() => {})`, never await in a hot path.
  A Redis failure must never block the user action.
- Per-resource tracking lives in controllers, not services.
  Services have no knowledge of visitor tracking.
- Enforce the 90-day retention TTL and HMAC-SHA256 hashing — never store raw visitor IPs.
- Burn-after-read pastes are NEVER cached — must always hit DB.

---

## 4. Admin Module

### 4.1 Design

The admin module is a deliberate exception to the 5-file pattern.
It has only 2 files: admin.routes.js + admin.controller.js.
No service, no repository, no schema.

Why: Admin is read-only, owner-only, and calls mongoose.model() and
Redis sCard() directly. Adding a full service/repository stack would be
over-engineering for a single stats endpoint.

### 4.2 Authentication

A shared secret header is checked in admin.routes.js middleware:

```js
const secret = req.headers['x-admin-secret'];
if (!secret || secret !== config.app.adminSecret) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
}
```

- Secret stored in `ADMIN_SECRET` env var on Render
- Frontend stores it in `sessionStorage` (cleared when browser closes)
- Never link to `/ns-panel-8x4k` from any public UI (`/admin` redirects `302 → /`)

### 4.3 Frontend routing

Admin is handled in App.jsx via pathname check (no React Router):

```js
const ADMIN_PATH = (import.meta.env.VITE_ADMIN_PATH || '/ns-panel-8x4k').replace(/\/+$/, '');
if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    window.location.replace(ADMIN_REDIRECT_URL); // redirects away to /
}
if (pathname === ADMIN_PATH) {
    return <AdminDashboard />;
}
```

---

## 5. Caching Strategy

Redis is a cache layer, not a primary store. All cache operations fail silently.

Read path: Redis → MongoDB on miss → warm Redis → return data
Write path: MongoDB first (source of truth) → Redis → return result

Cache TTLs are defined in config/index.js under cache:. Never hardcode TTL values.

| Cache key pattern    | TTL       | Purpose                       |
|----------------------|-----------|-------------------------------|
| url:redirect:{code}  | 1 hour    | Hot redirect path             |
| url:stats:{code}     | 5 minutes | Analytics, tolerate staleness |
| paste:{code}         | 10 minutes| Paste content                 |

Burn-after-read pastes bypass cache entirely — always hit DB.

---

## 6. Frontend Patterns

### 6.1 Routing (no React Router — pathname-based)

```
main.jsx:
  /s/:code, /r/:code → redirect to backend /:code
  /f/:code, /d/:code → redirect to backend /api/files/:code/download
  /p/:code, /paste/:code (or ?p=/?paste=) → <PasteViewer code={...} />
  anything else → <App />

App.jsx:
  /admin, /admin/* → redirect away to VITE_ADMIN_REDIRECT ('/')
  /ns-panel-8x4k   → <AdminDashboard />
  /p/:code, /paste/:code → <PasteViewer />
  anything else   → tab-based app (URL, Files, Text)

Vercel / Vite MPA routing (vercel.json + vite.config.js):
  /                 → index.html (pure HTML landing page, no React)
  /url-shortener    → url-shortener.html
  /file-share       → file-share.html
  /code-paste       → code-paste.html
  /safety           → safety.html
  /privacy          → privacy.html
  /terms            → terms.html
  /app              → app.html (React SPA)
  /p/:code, /paste/:code → app.html
  /ns-panel-8x4k    → app.html
  /admin, /admin/*  → 302 redirect to /
```

### 6.2 State ownership

| State type                              | Where it lives       |
|-----------------------------------------|----------------------|
| Cross-feature (online, toast, activeTab)| useStore (Zustand)   |
| Feature-local (form values, loading)    | useState in component|
| Offline queue / cache                   | offlineDB (IndexedDB)|
| Admin secret                            | sessionStorage       |

### 6.3 ESM-only rule for frontend

The frontend is ESM (type: module in package.json).
Never use require() in any file under apps/web/src/.
This is the single most common cause of black screen on Vercel.

```js
// WRONG — causes "require is not defined" in browser
const { client } = require('../../config/redis');

// RIGHT
import { something } from './something.js';
```

---

## 7. Middleware Stack Order (app.js)

Order matters. Never change without understanding the implications.

```
1. helmet()           — security headers
2. cors()             — dynamic origin allowlist (Vercel + Netlify + local)
3. express.json()     — body parsing (1mb limit)
4. morgan()           — request logging via Winston
5. botGuardMiddleware — blocks known vulnerability scanner user agents (403)
6. visitorMiddleware  — anonymized HMAC-SHA256 visitor tracking (90d TTL, skips crawlers)
7. generalLimiter     — rate limiting on /api/* routes
8. routes             — url, files, text, feedback, admin + /s,/r,/f,/d short redirects
9. 404 handler        — catch-all
10. errorMiddleware   — global error handler (must be last)
```

---

## 8. Pre-Change Checklist

```
□ Which module is affected? (url / files / text / admin / shared)
□ Which layer? (schema / repository / service / controller / route)
□ Does shared/ already have what I need?
□ Business logic? → service
□ DB access? → repository
□ HTTP handling? → controller
□ Visitor tracking? → fire-and-forget in controller, not service
□ Changed API response shape? → update frontend API client + override shareUrl
□ New error case? → add code to errorCodes.js first
□ New config value? → add to config/index.js first
□ Hot endpoint? → add Redis caching
□ Writing frontend code? → ESM only, no require()
□ Share URL? → baseUrl for API paths, frontendUrl for viewer paths,
               always override with window.location.origin on frontend
```

---

## 9. Things That Break This Project

| Anti-pattern                          | Why it breaks things                             |
|---------------------------------------|--------------------------------------------------|
| require() in frontend files           | Black screen on Vercel — browser has no require  |
| baseUrl for paste share links         | Paste viewer is on frontend, not API server      |
| await on visitor tracking             | Blocks redirect; Redis failure breaks user flow  |
| Caching burn-after-read pastes        | Allows multiple views of single-view content     |
| Business logic in controllers         | Untestable; mixes HTTP and domain concerns       |
| req/res passed into services          | Services become HTTP-aware and unportable        |
| Raw Error throws instead of AppError  | Error middleware can't classify → 500 for all   |
| Inline error strings instead of codes | Frontend can't localise; hard to grep            |
| Skipping Redis on hot paths           | MongoDB gets hammered; latency spikes            |
| Synchronous file I/O in routes        | Blocks the event loop; kills concurrency         |
| Direct DB calls in controllers        | Bypasses repository pattern; untestable          |
| Hardcoded config values               | Can't change without code deploy                 |
| Missing await on async DB calls       | Silent undefined returns; data corruption        |
| Growing clickLog array unboundedly    | MongoDB document exceeds 16 MB limit             |
| Blocking shutdown without drain       | In-flight requests killed; data loss             |
| Linking `/ns-panel-8x4k` publicly     | Exposes admin panel to discovery                 |

---

## 10. Adding a New Module (Step-by-Step)

```
1.  Create apps/api/src/modules/{name}/
2.  Write {name}.schema.js       — Mongoose model + indexes
3.  Write {name}.repository.js   — DB operations only
4.  Write {name}.service.js      — business logic + Joi validation
5.  Write {name}.controller.js   — HTTP handlers using ResponseFactory
                                   + per-resource visitor tracking (fire-and-forget)
6.  Write {name}.routes.js       — Router with rate limiters
7.  Register in app.js:          app.use('/api/{name}s', routes)
8.  Add error codes to errorCodes.js
9.  Add cache TTL to config/index.js if needed
10. Create apps/web/src/features/{name}/
11. Write {name}.api.js          — fetch wrapper (ESM only, no require)
12. Write {Name}.jsx             — React component
    - Always override shareUrl after API call:
      data.shareUrl = `${window.location.origin}/{path}/${data.shortCode}`;
13. Add tab to TABS array in App.jsx
```

Never skip steps. Never merge layers. Never use require() in frontend.