/** One-time entrances and frame-scheduled photo movement, scoped to History. */
export function initHistoryMotion() {
  const page = document.querySelector('.history-page');
  if (!page || !('IntersectionObserver' in window)) return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches) return;
  const targets = page.querySelectorAll(
    '.history-hero__content, .history-hero__visual, .history-story__heading, .history-chapter'
  );
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('history-entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  targets.forEach((target) => observer.observe(target));
  const hero = page.querySelector('.history-hero');
  const photo = page.querySelector('.history-hero__image');
  let frame = null;
  function updatePhoto() {
    frame = null;
    if (!hero || !photo) return;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const offset = Math.max(-18, Math.min(18, -rect.top * 0.045));
    photo.style.setProperty('--history-photo-offset', `${offset}px`);
  }
  function schedulePhoto() {
    if (frame === null) frame = requestAnimationFrame(updatePhoto);
  }
  window.addEventListener('scroll', schedulePhoto, { passive: true });
  window.addEventListener('resize', schedulePhoto);
  schedulePhoto();

  preference.addEventListener('change', () => {
    if (!preference.matches) return;
    observer.disconnect();
    window.removeEventListener('scroll', schedulePhoto);
    window.removeEventListener('resize', schedulePhoto);
    if (frame !== null) cancelAnimationFrame(frame);
    photo?.style.removeProperty('--history-photo-offset');
    targets.forEach((target) => target.classList.remove('history-entered'));
  });
}

// Solid green between the hero content and the start of its fade (see .history-hero in components.css).
const FADE_GAP = 0;

/**
 * Floating scroll button: hidden once the story section is on screen, and
 * switched to dark text while it sits over the light end of the hero's fade.
 */
export function initHistoryScrollCue() {
  const cue = document.querySelector('.history-scroll-cue');
  const story = document.querySelector('#our-story');
  const hero = document.querySelector('.history-hero');
  if (!cue || !story || !hero) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      cue.classList.toggle('is-hidden', entry.isIntersecting || entry.boundingClientRect.top < 0);
    }, { rootMargin: '0px 0px -25% 0px' });
    observer.observe(story);
  }

  let frame = null;
  function updateTone() {
    frame = null;
    const fade = Math.max(0, (parseFloat(getComputedStyle(hero).paddingBottom) || 0) - FADE_GAP);
    const heroBottom = hero.getBoundingClientRect().bottom;
    const cueRect = cue.getBoundingClientRect();
    const cueMiddle = cueRect.top + cueRect.height / 2;
    // From ~38% into the (eased) fade, dark text already contrasts better than light text.
    cue.classList.toggle('is-on-light', cueMiddle > heroBottom - fade * 0.62);
  }
  function scheduleTone() {
    if (frame === null) frame = requestAnimationFrame(updateTone);
  }
  window.addEventListener('scroll', scheduleTone, { passive: true });
  window.addEventListener('resize', scheduleTone);
  // The hero's height settles only after fonts and images load.
  if ('ResizeObserver' in window) new ResizeObserver(scheduleTone).observe(hero);
  window.addEventListener('load', scheduleTone);
  updateTone();
}
