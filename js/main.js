import { loadIncludes } from './utils/include.js';
import { loadAnalytics } from './utils/analytics.js';
import { initHeader } from './components/header.js';
import { initFooter } from './components/footer.js';
import { initBoardMembers } from './components/board-members.js';
import { initHomeSections } from './components/home-sections.js';
import { initHomeMotion } from './components/home-motion.js';
import { initHistoryMotion, initHistoryScrollCue } from './components/history-motion.js';
import { initHistoryCarousel } from './components/history-carousel.js';
import { initAgmCountdown } from './components/agm-countdown.js';
import { initGuideFinder } from './components/guide-finder.js';
import { initMembershipLightbox } from './components/membership-lightbox.js';
import { initSiteMotion } from './components/site-motion.js';

async function init() {
  // 1. Injeta header, footer e seções (todos os fetch rodam em paralelo)
  await loadIncludes();

  // 2. Liga o comportamento de cada componente que existir na página
  initHeader();
  initFooter();
  initBoardMembers();
  initHomeSections();
  initHomeMotion();
  initHistoryMotion();
  initHistoryScrollCue();
  initHistoryCarousel();
  initAgmCountdown();
  initGuideFinder();
  initMembershipLightbox();

  // Animações globais por último: precisa do conteúdo já montado
  initSiteMotion();

  // 3. Métricas (somente em produção)
  loadAnalytics();
}

// Scripts type="module" já são deferidos: o DOM está pronto aqui.
init();
