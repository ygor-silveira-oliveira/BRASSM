/**
 * Camada global de animações modernas (vale para todas as páginas).
 *
 * - Revelação ao rolar: blocos de conteúdo surgem com fade + deslize + leve
 *   desfoque, em cascata (stagger) quando entram juntos na tela.
 * - Títulos (h1/h2) sobem palavra por palavra, com máscara.
 * - Objetos flutuantes (orbes e anel dourado) nas seções, com parallax.
 * - Barra de progresso de leitura no topo e header com sombra ao rolar.
 * - Botões "magnéticos" e inclinação 3D em imagens de destaque (só mouse).
 *
 * Tudo é progressivo: sem JS ou com "reduzir movimento" ligado, o conteúdo
 * aparece normalmente, sem animação. Áreas que já têm animação própria
 * (home hero, Our History, Board, carrossel) ficam de fora.
 */

const EXCLUDE = [
  '.home-hero',
  '.history-hero',
  '.history-story__heading',
  '.history-chapter',
  '[class*="carousel"]',
  '.board',
  '.board-card',
  '.sr-only',
  'dialog',
  '[data-no-motion]',
].join(',');

const BLOCKS = [
  'h1', 'h2', 'h3', 'h4', 'p', 'figure', 'article', 'li', 'blockquote',
  'table', 'form', 'dl', 'img', 'svg.guide-route', '.soon__mark',
  '[class*="__actions"]', '[class*="-card"]', '[class*="__card"]',
].join(',');

const ZOOM_TAGS = new Set(['FIGURE', 'IMG', 'TABLE', 'SVG']);
const MAGNETIC = 'main a[class*="btn"], main a[class*="__download"], main .member-path__link:not(.member-path__link--mail)';
const TILT = '.membership-hero__table, .statute-intro__visual';

export function initSiteMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !('IntersectionObserver' in window)) return;

  const main = document.querySelector('main');
  if (!main) return;

  document.documentElement.classList.add('m-motion');

  const headings = splitHeadings(main);
  const blocks = collectBlocks(main, headings);
  observeReveals([...headings, ...blocks]);

  addOrbs(main);
  initProgressAndHeader();

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    initMagnetic();
    initTilt();
  }
}

/* ---------- Títulos palavra por palavra ---------- */

function splitHeadings(main) {
  const list = [...main.querySelectorAll('h1, h2')].filter(
    (h) => !h.closest(EXCLUDE) && !hasOwnAnimation(h) && h.textContent.trim()
  );

  for (const heading of list) {
    heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
    let index = 0;
    const walk = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          for (const part of parts) {
            if (!part) continue;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
              continue;
            }
            const word = document.createElement('span');
            word.className = 'm-word';
            word.setAttribute('aria-hidden', 'true');
            const inner = document.createElement('span');
            inner.className = 'm-word__inner';
            inner.style.setProperty('--i', index++);
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          child.setAttribute('aria-hidden', 'true');
          walk(child);
        }
      }
    };
    walk(heading);
    heading.classList.add('m-split');
  }
  return list;
}

/* ---------- Blocos revelados ao rolar ---------- */

function collectBlocks(main, headings) {
  const skip = new Set(headings);
  const candidates = [...main.querySelectorAll(BLOCKS)].filter(
    (el) => !skip.has(el) && !el.closest(EXCLUDE) && !hasOwnAnimation(el)
  );
  const set = new Set(candidates);
  // Mantém só o bloco mais externo (um card anima inteiro, não cada parágrafo)
  const outer = candidates.filter((el) => {
    for (let p = el.parentElement; p && p !== main; p = p.parentElement) {
      if (set.has(p) || skip.has(p)) return false;
    }
    return true;
  });
  for (const el of outer) {
    el.classList.add('m-reveal', ZOOM_TAGS.has(el.tagName.toUpperCase()) ? 'm-reveal--zoom' : 'm-reveal--up');
  }
  return outer;
}

function observeReveals(targets) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top
        || a.boundingClientRect.left - b.boundingClientRect.left);

    visible.forEach((entry, i) => {
      const el = entry.target;
      observer.unobserve(el);
      const delay = Math.min(i, 8) * 90;
      if (el.classList.contains('m-split')) {
        el.style.setProperty('--m-delay', `${delay}ms`);
        el.classList.add('m-words-in');
        // Garantia: mesmo que a animação não rode, as palavras aparecem
        const words = el.querySelectorAll('.m-word__inner').length;
        setTimeout(() => el.classList.add('m-done'), delay + Math.min(words, 14) * 55 + 1200);
        return;
      }
      el.style.setProperty('--m-delay', `${delay}ms`);
      el.classList.remove('m-reveal');
      el.classList.add('m-in');
      let finished = false;
      const cleanup = () => {
        if (finished) return;
        finished = true;
        el.classList.remove('m-in', 'm-reveal--up', 'm-reveal--zoom');
        el.style.removeProperty('--m-delay');
        el.removeEventListener('animationend', onEnd);
      };
      const onEnd = (event) => { if (event.target === el) cleanup(); };
      el.addEventListener('animationend', onEnd);
      // Garantia: libera o bloco mesmo se o navegador não rodar a animação
      setTimeout(cleanup, delay + 1500);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach((el) => observer.observe(el));
}

/* ---------- Objetos flutuantes com parallax ---------- */

function addOrbs(main) {
  const sections = [...main.querySelectorAll('section')].filter(
    (s) => !s.closest(EXCLUDE) && !s.parentElement.closest('section') && s.offsetHeight > 320
  );
  if (!sections.length) return;

  sections.forEach((section, i) => {
    const dark = isDark(section);
    if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
    section.classList.add('m-has-orbs');
    const wrap = document.createElement('div');
    wrap.className = `m-orbs ${dark ? 'm-orbs--dark' : 'm-orbs--light'} ${i % 2 ? 'm-orbs--flip' : ''}`;
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<span class="m-orb m-orb--a"></span><span class="m-orb m-orb--b"></span><span class="m-ring"></span>';
    section.prepend(wrap);
  });

  const wraps = sections.map((s) => s.querySelector(':scope > .m-orbs'));
  let frame = null;
  const update = () => {
    frame = null;
    const vh = window.innerHeight;
    wraps.forEach((wrap, i) => {
      const rect = sections[i].getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) return;
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      wrap.style.setProperty('--m-par', `${(progress * -70).toFixed(1)}px`);
    });
  };
  const schedule = () => { if (frame === null) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}

/* ---------- Barra de progresso + header ---------- */

function initProgressAndHeader() {
  const bar = document.createElement('div');
  bar.className = 'm-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const header = document.querySelector('.site-header');

  let frame = null;
  const update = () => {
    frame = null;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.transform = `scaleX(${p})`;
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  const schedule = () => { if (frame === null) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}

/* ---------- Botões magnéticos ---------- */

function initMagnetic() {
  for (const btn of document.querySelectorAll(MAGNETIC)) {
    btn.classList.add('m-magnetic');
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.3;
      btn.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
    btn.addEventListener('pointerleave', () => {
      const from = btn.style.translate || '0px 0px';
      btn.style.translate = '';
      btn.animate([{ translate: from }, { translate: '0px 0px' }], {
        duration: 450,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      });
    });
  }
}

/* ---------- Inclinação 3D em imagens de destaque ---------- */

function initTilt() {
  for (const el of document.querySelectorAll(TILT)) {
    if (hasOwnAnimation(el)) continue;
    el.classList.add('m-tilt');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--m-rx', `${(-py * 5).toFixed(2)}deg`);
      el.style.setProperty('--m-ry', `${(px * 6).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--m-rx', '0deg');
      el.style.setProperty('--m-ry', '0deg');
    });
  }
}

/* ---------- Utilidades ---------- */

function hasOwnAnimation(el) {
  const name = getComputedStyle(el).animationName;
  return name && name !== 'none';
}

function isDark(el) {
  const m = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g);
  if (!m || (m[3] !== undefined && Number(m[3]) === 0)) return false;
  const [r, g, b] = m.map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.35;
}
