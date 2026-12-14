import { create } from 'zustand';

/**
 * useStore — global Zustand store.
 *
 * Scaling rule: keep only truly cross-feature state here.
 *               Feature-local state lives in the component itself (useState).
 */
const useStore = create((set) => ({
  // ── Online status ─────────────────────────────────────────────────────────
  isOnline: navigator.onLine,
  setOnline: (v) => set({ isOnline: v }),

  // ── Toast notifications ───────────────────────────────────────────────────
  toasts: [],
  addToast(message, type = 'info', duration = 4000) {
    const id = Date.now();
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), duration);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  // ── Active tool tab ───────────────────────────────────────────────────────
  activeTab: (() => {
    try {
      const pathname = window.location.pathname.replace(/\/+$/, '');
      if (pathname === '/url-shortener' || pathname === '/url-shortener.html') return 'url';
      if (pathname === '/file-share' || pathname === '/file-share.html') return 'files';
      if (pathname === '/code-paste' || pathname === '/code-paste.html') return 'text';

      const searchParam = new URLSearchParams(window.location.search).get('tab');
      const hashParam = window.location.hash.replace('#', '');
      const candidate = searchParam || hashParam;
      return ['url', 'files', 'text'].includes(candidate) ? candidate : 'url';
    } catch {
      return 'url';
    }
  })(),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));

export default useStore;
