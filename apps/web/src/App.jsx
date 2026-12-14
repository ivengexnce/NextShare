import useStore from './store/useStore';
import { useOffline } from './shared/hooks/useOffline';
import UrlShortener from './features/url/UrlShortener';
import FileShare from './features/files/FileShare';
import TextShare from './features/text/TextShare';
import PasteViewer from './features/text/PasteViewer';
import AdminDashboard from './features/admin/AdminDashboard';

const TABS = [
  { id: 'url',   label: 'URL Shortener', path: '/url-shortener' },
  { id: 'files', label: 'File Sharing',  path: '/file-share' },
  { id: 'text',  label: 'Code Paste',    path: '/code-paste' },
];

const ROUTE_SEO = {
  '/url-shortener': {
    h1: 'Free URL shortener with custom links, no account',
    sub: 'Create short URLs with custom aliases, optional expiry, and anonymized click counts in Redis.',
  },
  '/file-share': {
    h1: 'Free temporary file sharing up to 50 MB, no account',
    sub: 'Share files with optional Scrypt password protection, download limits, and automatic expiry.',
  },
  '/code-paste': {
    h1: 'Free online code paste & burn-after-read pastebin',
    sub: 'Share code or text snippets across 23+ languages with optional expiry and burn-after-read.',
  },
};

const COMPONENTS = { url: UrlShortener, files: FileShare, text: TextShare };

const ADMIN_PATH = (import.meta.env.VITE_ADMIN_PATH || '/ns-panel-8x4k').replace(/\/+$/, '');
const ADMIN_REDIRECT_URL = import.meta.env.VITE_ADMIN_REDIRECT || '/';

export default function App() {
  useOffline();
  const { activeTab, setActiveTab, isOnline, toasts, removeToast } = useStore();
  const ActiveComponent = COMPONENTS[activeTab];

  const pathname = window.location.pathname.replace(/\/+$/, '');
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    window.location.replace(ADMIN_REDIRECT_URL);
    return null;
  }

  if (pathname === ADMIN_PATH) {
    return <AdminDashboard />;
  }

  const pasteMatch = pathname.match(/^\/(?:p|paste)\/([a-zA-Z0-9_-]+)/);
  if (pasteMatch) {
    return <PasteViewer code={pasteMatch[1]} />;
  }

  const normalizedRoute = pathname.replace(/\.html$/, '');
  const seoMeta = ROUTE_SEO[normalizedRoute] || {
    h1: 'Free URL shortener, file sharing and code paste, no account',
    sub: 'No accounts, no ads, open source. Shorten links, send expiring files up to 50 MB, or create burn-after-read pastes.',
  };

  return (
    <div className="app">

      {/* ── Offline Banner ───────────────────────────────────────────────── */}
      {!isOnline && (
        <div className="offline-banner">
          // offline mode — items queue locally and sync on reconnect
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="header">
        <div className="header-inner">
          <a href="/" className="logo" style={{ textDecoration: 'none' }}>
            <div className="logo-mark">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M12.5 5.5L19 12l-6.5 6.5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="logo-text">Next<span>Share</span></span>
          </a>

          <div className={`status-badge ${isOnline ? 'status-badge--online' : 'status-badge--offline'}`}>
            <span className="status-dot" />
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      </header>

      {/* ── Tab Bar ─────────────────────────────────────────────────────── */}
      <nav className="tab-bar">
        <div className="tab-bar-inner">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`tab ${activeTab === t.id ? 'tab--active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <span className="tab-dot" />
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ── Main ────────────────────────────────────────────────────────── */}
      <main className="main">
        <div className="app-seo-intro">
          <h1 className="app-seo-h1">{seoMeta.h1}</h1>
          <p className="app-seo-sub">{seoMeta.sub}</p>
        </div>

        <ActiveComponent />

        <section className="app-seo-guide" aria-label="Tool overview and safety details">
          <h2>Open-source sharing without sign-up walls</h2>
          <p>
            Every link, file, and paste created on NextShare works without an account or ads. Files support 1 to 30 day
            expiration, optional passwords, and download limits; code pastes support burn-after-read destruction.
            Need details on IP hashing, retention limits, or takedowns? Read our{' '}
            <a href="/safety" style={{ color: 'var(--accent-l)', textDecoration: 'underline' }}>Safety &amp; Privacy</a> page.
          </p>
          <div className="app-seo-links">
            <a href="/url-shortener" className="app-seo-pill">URL Shortener</a>
            <a href="/file-share" className="app-seo-pill">File Sharing (50 MB)</a>
            <a href="/code-paste" className="app-seo-pill">Code Paste (23+ langs)</a>
            <a href="/safety" className="app-seo-pill">Safety &amp; Privacy</a>
            <a
              href="mailto:workwithmeetmaru@gmail.com?subject=NextShare%20Abuse%20Report"
              className="app-seo-pill"
            >
              Report Abuse
            </a>
          </div>
        </section>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <div style={{ borderTop: '1px solid var(--bdr)' }}>
        <footer className="footer">
          <div>
            <div className="footer-brand">Next<span>Share</span></div>
            <div className="footer-credit">
              Built by{' '}
              <a href="https://github.com/ivengexnce" target="_blank" rel="noreferrer">Meet Maru</a>
              {' '}· MIT License
            </div>
          </div>
          <div className="footer-links">
            <a href="/safety">Safety &amp; Privacy</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="mailto:workwithmeetmaru@gmail.com?subject=NextShare%20Abuse%20Report">Report Abuse</a>
            <a href="https://github.com/ivengexnce/NextShare" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </footer>
      </div>

      {/* ── Toast Stack ─────────────────────────────────────────────────── */}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.type}`}>
            <span>{t.message}</span>
            <button className="toast-close" onClick={() => removeToast(t.id)}>✕</button>
          </div>
        ))}
      </div>

    </div>
  );
}