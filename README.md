> ⭐ Star this if you found it useful — it helps others discover it too...

<div align="center">

<img src="docs/screenshots/hero.png" alt="NextShare — open source URL shortener, file sharing and code paste tool landing page" width="100%" />

# 🔗 NextShare — Open Source URL Shortener, File Sharing & Code Paste Tool

**Share links, files & code. Instantly.** No accounts. No ads.
A free, open-source alternative to Bitly, WeTransfer, and Pastebin — three dev tools in one app.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-nextsharebymeet.vercel.app-00FFB3?style=for-the-badge&labelColor=0d1117)](https://nextsharebymeet.vercel.app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&labelColor=0d1117)](LICENSE)
[![Made with React](https://img.shields.io/badge/Frontend-React_18-61DAFB?style=for-the-badge&logo=react&labelColor=0d1117)](https://react.dev)
[![Made with Node](https://img.shields.io/badge/Backend-Node.js_20-339933?style=for-the-badge&logo=nodedotjs&labelColor=0d1117)](https://nodejs.org)
[![Redirects](https://img.shields.io/badge/Redirects-%3C100ms-00FFB3?style=for-the-badge&labelColor=0d1117)](#)
[![Stars](https://img.shields.io/github/stars/ivengexnce/NextShare?style=for-the-badge&color=00FFB3&labelColor=0d1117)](https://github.com/ivengexnce/NextShare/stargazers)

**Keywords:** url shortener open source · self hosted link shortener · file sharing app react node · code paste tool · pastebin alternative · bitly alternative · PWA offline file share · MERN stack developer tool

</div>

---

## 📌 Why NextShare?

Most link-shortener and file-sharing tools are closed-source SaaS products with accounts, paywalls, and ad trackers. **NextShare** skips all of that:

- 🚫 **No accounts, no ads** — use every tool instantly without sign-up walls or third-party ad pixels
- 🔒 **Safety & transparency** — open source ([Safety & Privacy policy](https://nextsharebymeet.vercel.app/safety)), auto-expiring files, optional passwords, and burn-after-read pastes
- 🆓 **Zero licensing cost** — MIT licensed, self-host anywhere
- ⚡ **Sub-100ms redirects** — Redis-backed, MongoDB for durability
- 📴 **Works offline** — installable PWA with background sync
- 🧱 **Production-grade architecture** — layered backend (controller/service/repository), not a weekend script

---

## 🎬 Demo

<!-- Replace this placeholder with an actual screen recording exported as a GIF.
     Recommended tool: LICEcap (Windows/macOS) or Peek (Linux).
     Recommended dimensions: 1280×720, capped at 15 fps to keep file size under 10 MB.
     Suggested flow to record: shorten a URL → copy the short link → paste it in a new tab and confirm the redirect. -->

> 🎥 Demo GIF coming soon — [watch the live demo](https://nextsharebymeet.vercel.app/app) in the meantime.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔗 **URL Shortener** | Custom short codes, configurable expiry, live click stats |
| 📁 **File Sharing** | Drag-and-drop uploads up to 50 MB, auto-expiring download links, no account needed |
| 📝 **Code / Text Paste** | 15+ language syntax highlighting, burn-after-read mode, offline support |
| 📊 **Admin Analytics Dashboard** | Owner-only, secret-gated, Chart.js visualizations of traffic |
| 📡 **Unique Visitor Tracking** | Redis Set-based deduplication — accurate, low-overhead analytics |
| 📴 **Offline-First PWA** | IndexedDB caching + background sync, installable on any device |
| 📱 **Fully Responsive UI** | Six breakpoints, hamburger nav, reduced-motion support |
| ⚙️ **Scalable Architecture** | Cache-aside Redis layer, MongoDB source of truth, horizontal-scaling-ready |

---

## 📸 Screenshots

<table>
<tr>
<td width="50%">

**URL Shortener**
<img src="docs/screenshots/url-shortener.png" alt="NextShare URL shortener — shorten any link with custom code and expiry" width="100%" />

</td>
<td width="50%">

**With link history & stats**
<img src="docs/screenshots/url-shortener-history.png" alt="NextShare URL shortener with recent links, copy and stats" width="100%" />

</td>
</tr>
<tr>
<td width="50%">

**File Sharing**
<img src="docs/screenshots/file-sharing.png" alt="NextShare file sharing — drag and drop upload, auto-expiring links" width="100%" />

</td>
<td width="50%">

**Code / Text Paste**
<img src="docs/screenshots/code-paste.png" alt="NextShare code paste — syntax highlighting and burn-after-read" width="100%" />

</td>
</tr>
</table>

<details>
<summary><strong>Code paste result view</strong></summary>
<br/>
<img src="docs/screenshots/code-paste-result.png" alt="NextShare code paste result with shareable link" width="60%" />
</details>

---

## 🖥️ Live Demo

| | |
|---|---|
| 🌐 Landing Page | [nextsharebymeet.vercel.app](https://nextsharebymeet.vercel.app/) |
| 🧰 Full App | [nextsharebymeet.vercel.app/app](https://nextsharebymeet.vercel.app/app) |
| 🔗 URL Shortener | [nextsharebymeet.vercel.app/url-shortener](https://nextsharebymeet.vercel.app/url-shortener) |
| 📁 File Sharing | [nextsharebymeet.vercel.app/file-share](https://nextsharebymeet.vercel.app/file-share) |
| 📝 Code Paste | [nextsharebymeet.vercel.app/code-paste](https://nextsharebymeet.vercel.app/code-paste) |
| 🛡️ Safety & Privacy | [nextsharebymeet.vercel.app/safety](https://nextsharebymeet.vercel.app/safety) |
| ⚙️ API | Hosted on Render |

---

## 🛡️ Safety & Privacy

Full policy: **[nextsharebymeet.vercel.app/safety](https://nextsharebymeet.vercel.app/safety)**

- **No accounts:** Zero signups, emails, or user profiles. File uploads return a private **delete token** so you can manually remove content anytime.
- **Open source:** Inspect or self-host the entire codebase under the MIT License at [github.com/ivengexnce/NextShare](https://github.com/ivengexnce/NextShare).
- **Auto-expiring shares:** Files expire in **1–30 days**; pastes support presets from **10 minutes to 30 days**; short links support configurable expiry.
- **File protection & abuse filtering:** Optional salted **Scrypt** password protection, **download limits (1–1,000)**, executable extension blocking, and magic-byte binary signature checks.
- **Burn-after-read pastes:** Bypass Redis caching and atomically destroy content upon first retrieval. (Note: links and files are transmitted over HTTPS, not end-to-end encrypted on disk.)
- **No ads, honest visit counting:** No ad networks or tracking cookies. Unique visits are counted using **keyed HMAC-SHA256 IP hashes** in Redis with an automatic **90-day retention TTL** — raw IPs are not stored in Redis visitor sets or MongoDB share records.
- **Report abuse:** Email **[workwithmeetmaru@gmail.com](mailto:workwithmeetmaru@gmail.com?subject=NextShare%20Abuse%20Report)** with the full share URL (`/s/code`, `/f/code`, or `/p/code`) for prompt takedown, or open a non-sensitive [GitHub Issue](https://github.com/ivengexnce/NextShare/issues).

---

## 🏗️ Architecture Overview

```
HTTP Request
     │
     ▼
Controller        ← HTTP only. No business logic.
     │
     ▼
Service           ← Business logic. Never touches req/res.
     │
     ▼
Repository        ← Database operations only.
     │
     ▼
Schema / Model    ← Data shape (Mongoose).
```

Strict layer separation across `url`, `files`, and `text` modules. The `admin` module is a deliberate, documented exception — read-only, talking to MongoDB/Redis directly.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 · Vite 4 · Zustand · IndexedDB (idb) |
| Backend | Node.js 20 · Express 4 · Mongoose 7 · Redis 4 |
| Database | MongoDB 7 |
| Cache | Redis 7 (cache-aside pattern) |
| Deployment | Render (API) · Vercel (Frontend) |
| PWA | Service Workers · Background Sync · Offline Queue |

**Searchable stack tags:** `react` `nodejs` `expressjs` `mongodb` `redis` `vite` `zustand` `pwa` `javascript` `full-stack` `rest-api` `mern-stack`

---

## ⚡ Quick Start

```bash
git clone https://github.com/ivengexnce/NextShare.git
cd NextShare
npm install
```

**Configure environment** — copy `.env.example` → `.env`:

```
MONGODB_URI=
REDIS_URL=
BASE_URL=
FRONTEND_URL=
ADMIN_SECRET=
```

**Run locally:**

```bash
cd apps/api && npm run dev     # backend
cd apps/web && npm run dev     # frontend
```

**Or with Docker:**

```bash
docker compose up
```

---

## 📊 How Analytics Work

Unique visitors are counted using **keyed HMAC-SHA256 IP hashes** stored in Redis Sets with an automatic **90-day retention limit (`EXPIRE`)**, giving memory-efficient deduplication without storing raw IP addresses:

| Redis Key | Purpose | Retention |
|---|---|---|
| `visitors:global` | Anonymized unique human visitors site-wide | 90-day TTL |
| `visitors:url:{code}` | Unique clicks per short link (hashed IP) | 90-day TTL |
| `visitors:paste:{code}` | Unique views per paste (hashed IP) | 90-day TTL |
| `visitors:file:{code}` | Unique downloads per file (hashed IP) | 90-day TTL |

**Core rule:** MongoDB is the source of truth; Redis is a speed layer. If Redis goes down, the app still works correctly — just slower.

---

## 📈 Built to Scale

NextShare ships with a documented scaling path — not just a demo:

- Cache-aside Redis on any endpoint exceeding 100 req/min
- Async upload queue (Bull) past 20 uploads/min
- Horizontal API scaling with stateless design (shared Redis, no sticky sessions)
- S3-ready file storage migration path for multi-instance deployments
- HyperLogLog fallback for visitor tracking at massive scale

---

## 🗂️ Project Structure

```
NextShare/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── config/              # DB, Redis, env config
│   │   │   ├── modules/
│   │   │   │   ├── admin/           # Admin analytics, file inspection & feedback moderation
│   │   │   │   ├── feedback/        # Testimonials & public issue tracker API
│   │   │   │   ├── files/           # controller · repository · routes · schema · service
│   │   │   │   ├── text/            # controller · repository · routes · schema · service
│   │   │   │   └── url/             # controller · repository · routes · schema · service
│   │   │   ├── shared/
│   │   │   │   ├── errors/          # AppError, errorCodes
│   │   │   │   ├── middleware/      # botGuard, error, rateLimit, upload, visitor
│   │   │   │   └── utils/           # hash, logger, response.factory, visitors
│   │   │   ├── app.js
│   │   │   └── server.js
│   │   └── package.json
│   └── web/
│       ├── public/                  # favicon, PWA icons, manifest, robots.txt, sitemap.xml
│       ├── src/
│       │   ├── features/
│       │   │   ├── admin/           # AdminDashboard.jsx (/ns-panel-8x4k)
│       │   │   ├── files/           # FileShare.jsx + files.api.js
│       │   │   ├── text/            # TextShare.jsx, PasteViewer.jsx + text.api.js
│       │   │   └── url/             # UrlShortener.jsx + url.api.js
│       │   ├── shared/
│       │   │   ├── components/      # FeedbackPrompt.jsx
│       │   │   └── hooks/           # useOffline.js
│       │   ├── store/               # useStore.js, offlineDB.js
│       │   ├── styles/
│       │   ├── App.jsx
│       │   └── main.jsx
│       ├── app.html                 # React SPA entry (mounted at /app, /p/:code, /ns-panel-8x4k)
│       ├── code-paste.html          # Dedicated SEO code paste page (/code-paste)
│       ├── file-share.html          # Dedicated SEO file sharing page (/file-share)
│       ├── index.html               # Static landing page (mounted at /)
│       ├── privacy.html             # Privacy policy (/privacy)
│       ├── safety.html              # Safety & architecture page (/safety)
│       ├── terms.html               # Terms & conditions (/terms)
│       ├── url-shortener.html       # Dedicated SEO URL shortener page (/url-shortener)
│       ├── vercel.json
│       ├── vite.config.js
│       └── package.json
├── docker/
│   ├── Dockerfile.api
│   └── docker-compose.yml
├── docs/
│   ├── screenshots/                 # README screenshots
│   ├── AI_SYSTEM_PROMPT.md
│   ├── ARCHITECTURE.md
│   └── SCALING_RULES.md
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
└── package-lock.json
```

---

## ❓ FAQ

### Is NextShare free to use?

**Yes.** NextShare is MIT licensed and completely free to self-host, modify, and fork.

### Do I need an account?

**No.** Every tool works instantly without requiring sign-up or login.

### Can I use this as a Bitly or Pastebin replacement?

**Yes.** NextShare combines URL shortening, secure paste sharing (including burn-after-read), and file sharing in a single self-hosted platform — offering features that neither Bitly nor Pastebin provide together.

### Does it work offline?

**Yes.** NextShare is a Progressive Web App (PWA) with IndexedDB caching and Background Sync, allowing core functionality to work even when you're offline.

### What makes this different from a typical student project?

NextShare is built with production-oriented engineering practices, including:

- Layered architecture (Controller → Service → Repository)
- Redis caching strategy
- Visitor analytics
- Secure authentication and API design
- A documented scaling plan from a single-node deployment to handling **1M+ requests per day**

### Can I deploy this myself?

**Yes.** You can deploy:

- **Backend:** Render or any Node.js hosting provider
- **Frontend:** Vercel or any static hosting platform
- **Local Development:** Docker Compose is included for a consistent development and deployment environment

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a PR.

The short version:

- Maintain the layered architecture: `Controller → Service → Repository → Schema`
- Keep the frontend **ESM-only** — no `require()` in any frontend file
- Follow the existing coding style and project structure

---

## 👤 Author

**Meet Maru**

AI & ML Engineer • Full-Stack Developer
📍 Mumbai, India

- President, CSI VIVA
- Front-End AI Engineering Intern @ FlyRank

**Connect:**

- 🌐 Portfolio: [meetmaru.dev](https://meetmaru.dev)
- 💼 LinkedIn: [linkedin.com/in/meet-maru-ai](https://www.linkedin.com/in/meet-maru-ai)
- 💻 GitHub: [github.com/ivengexnce](https://github.com/ivengexnce)

---

## 📄 License

This project is licensed under the **MIT License**. Copyright © Meet Maru

You are free to use, modify, distribute, and self-host this project in accordance with the terms of the MIT License.

---

**Thank you for your support! ❤️**
