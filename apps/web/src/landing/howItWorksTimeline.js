import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HUD_META = [
  { badge: 'OVERVIEW', caption: 'Four-step architecture walkthrough' },
  { badge: '01 / 04', caption: 'Client UI · React, Zustand & IndexedDB' },
  { badge: '02 / 04', caption: 'API Validation · Express, Joi & MongoDB' },
  { badge: '03 / 04', caption: 'Redis Cache · In-memory TTL hits' },
  { badge: '04 / 04', caption: 'Share Link · Expiry, caps & 90d counts' },
  { badge: 'COMPLETE', caption: 'Ready to share' },
];

/**
 * Initialize GSAP ScrollTrigger 7-scene storytelling for #how-it-works
 * with responsive desktop pinning, mobile vertical timeline conversion,
 * reduced-motion respect, and full listener/ScrollTrigger cleanup.
 */
export function initHowItWorksStory() {
  gsap.registerPlugin(ScrollTrigger);
  const section = document.getElementById('how-it-works');
  const stagePin = document.getElementById('hiwPinnedStage');
  if (!section || !stagePin) return () => {};

  const scenes = Array.from(section.querySelectorAll('.hiw-scene'));
  const hudPills = Array.from(section.querySelectorAll('.hiw-hud-pill'));
  const hudBadge = document.getElementById('hiwHudBadge');
  const hudCaption = document.getElementById('hiwHudCaption');
  const tlNodes = Array.from(section.querySelectorAll('[data-tl-node]'));
  const tlRailFill = document.getElementById('hiwTlRailFill');
  const copyBtn = document.getElementById('hiwDemoCopyBtn');
  const generatedUrlEl = document.getElementById('hiwGeneratedUrl');

  let activeScene = 0;

  function setHudScene(idx) {
    const safeIdx = Math.max(0, Math.min(scenes.length - 1, idx));
    activeScene = safeIdx;

    scenes.forEach((sc, i) => sc.classList.toggle('is-visible', i === safeIdx));
    hudPills.forEach((pill, i) => pill.classList.toggle('is-current', i === safeIdx));

    const meta = HUD_META[safeIdx] || HUD_META[0];
    if (hudBadge) hudBadge.textContent = meta.badge;
    if (hudCaption) hudCaption.textContent = meta.caption;
  }

  function setTimelineStep(litCount) {
    tlNodes.forEach((node, idx) => {
      node.classList.toggle('is-lit', idx <= litCount);
    });
  }

  // Interactive copy button in Scene 6
  const onCopyClick = () => {
    if (!copyBtn || !generatedUrlEl) return;
    navigator.clipboard?.writeText(generatedUrlEl.textContent.trim()).catch(() => {});
    copyBtn.textContent = 'Copied ✓';
    copyBtn.classList.add('copied');
    window.setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('copied');
    }, 1800);
  };
  if (copyBtn) copyBtn.addEventListener('click', onCopyClick);

  const mm = gsap.matchMedia();
  let masterTl = null;

  // Desktop (>= 960px, motion allowed): Pinned 7-scene scrubbed storytelling
  mm.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
    setHudScene(0);
    setTimelineStep(0);

    // Subtle ambient & hero 3D parallax
    gsap.from('#hiwScene1 .hiw-eyebrow, #hiwScene1 .hiw-hero-title, #hiwScene1 .hiw-hero-sub, #hiwScene1 .hiw-scroll-cue', {
      y: 22,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#hiwScene1',
        start: 'top 82%',
        once: true,
      },
    });

    gsap.to('#hiwChainTile', {
      y: -14,
      rotationY: -6,
      rotationX: 4,
      duration: 3.2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

    gsap.to('#hiwOrb1', {
      y: 90,
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
    });

    gsap.to('#hiwOrb2', {
      y: -80,
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
    });

    gsap.set(scenes, { autoAlpha: 0, y: 28, scale: 0.98 });
    gsap.set(scenes[0], { autoAlpha: 1, y: 0, scale: 1 });

    // Pinned sequence covering Scenes 2 -> 7 cleanly
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stagePin,
        start: 'top 68px',
        end: '+=3400',
        scrub: 0.65,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate(self) {
          const p = self.progress;
          if (p < 0.22) {
            if (activeScene !== 0) setHudScene(0);
            const sub = Math.min(3, Math.floor((p / 0.22) * 4));
            setTimelineStep(sub);
          } else if (p < 0.39) {
            if (activeScene !== 1) setHudScene(1);
          } else if (p < 0.56) {
            if (activeScene !== 2) setHudScene(2);
          } else if (p < 0.73) {
            if (activeScene !== 3) setHudScene(3);
          } else if (p < 0.89) {
            if (activeScene !== 4) setHudScene(4);
          } else {
            if (activeScene !== 5) setHudScene(5);
          }
        },
      },
    });
    masterTl = tl;

    // Scene 2: Fill horizontal 4-step rail & reveal cards sequentially (0 -> 2.2)
    if (tlRailFill) {
      tl.fromTo(tlRailFill, { scaleX: 0 }, { scaleX: 1, duration: 2.0, ease: 'none' }, 0);
    }
    tl.to({}, { duration: 0.3 });

    // Transition Scene 2 -> Scene 3 (Client UI)
    tl.to(scenes[0], { autoAlpha: 0, y: -24, scale: 0.97, duration: 0.5 })
      .fromTo(scenes[1], { autoAlpha: 0, y: 32, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 }, '<+0.15')
      .fromTo('#hiwFileChip', { y: -32, scale: 0.92, opacity: 0.4 }, { y: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out' })
      .to({}, { duration: 0.6 });

    // Transition Scene 3 -> Scene 4 (API Validation)
    tl.to(scenes[1], { autoAlpha: 0, y: -24, scale: 0.97, duration: 0.5 })
      .fromTo(scenes[2], { autoAlpha: 0, y: 32, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 }, '<+0.15')
      .fromTo('#hiwFlowPulse', { x: '-100%' }, { x: '280%', duration: 0.9, ease: 'power1.inOut' })
      .to({}, { duration: 0.55 });

    // Transition Scene 4 -> Scene 5 (Redis Cache)
    tl.to(scenes[2], { autoAlpha: 0, y: -24, scale: 0.97, duration: 0.5 })
      .fromTo(scenes[3], { autoAlpha: 0, y: 32, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 }, '<+0.15')
      .fromTo('#hiwRedisL3', { y: -14 }, { y: 0, duration: 0.5, ease: 'back.out(1.6)' })
      .fromTo('#hiwRedisL2', { y: -8 }, { y: 0, duration: 0.4 }, '<+0.1')
      .to({}, { duration: 0.55 });

    // Transition Scene 5 -> Scene 6 (Share the Link + Copy visual)
    tl.to(scenes[3], { autoAlpha: 0, y: -24, scale: 0.97, duration: 0.5 })
      .fromTo(scenes[4], { autoAlpha: 0, y: 32, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 }, '<+0.15')
      .fromTo('#hiwGeneratedUrl', { opacity: 0.25, x: -12 }, { opacity: 1, x: 0, duration: 0.6 })
      .to({}, { duration: 0.55 });

    // Transition Scene 6 -> Scene 7 (Completion)
    tl.to(scenes[4], { autoAlpha: 0, y: -24, scale: 0.97, duration: 0.5 })
      .fromTo(scenes[5], { autoAlpha: 0, y: 28, scale: 0.95 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65 }, '<+0.15')
      .fromTo('#hiwCheckRing', { scale: 0.75 }, { scale: 1, duration: 0.5, ease: 'back.out(1.8)' })
      .to({}, { duration: 0.4 });
  });

  // Tablet / Mobile (< 960px, motion allowed): Vertical timeline, unpinned clean staggered chapters
  mm.add('(max-width: 959px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.set(scenes, { clearProps: 'all' });
    setTimelineStep(3);

    scenes.forEach((sc) => {
      gsap.from(sc, {
        y: 22,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sc,
          start: 'top 86%',
          once: true,
        },
      });
    });
  });

  // Interactive HUD jump pills on Desktop
  const pillOffsets = [0.08, 0.28, 0.45, 0.62, 0.79, 0.95];
  const pillHandlers = [];
  hudPills.forEach((pill, i) => {
    const handler = () => {
      if (masterTl && masterTl.scrollTrigger) {
        const st = masterTl.scrollTrigger;
        const targetScroll = st.start + (st.end - st.start) * (pillOffsets[i] ?? 0);
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
    };
    pill.addEventListener('click', handler);
    pillHandlers.push([pill, handler]);
  });

  // Return cleanup function
  return () => {
    mm.revert();
    if (copyBtn) copyBtn.removeEventListener('click', onCopyClick);
    pillHandlers.forEach(([el, fn]) => el.removeEventListener('click', fn));
  };
}

let cleanupStory = null;

function mount() {
  if (cleanupStory) cleanupStory();
  cleanupStory = initHowItWorksStory();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true });
} else {
  mount();
}

window.addEventListener('load', () => {
  ScrollTrigger.refresh();
}, { once: true });

window.addEventListener('pagehide', () => {
  if (cleanupStory) cleanupStory();
}, { once: true });

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (cleanupStory) cleanupStory();
  });
}
