/**
 * Expande a tabela "Ways to Participate" na mesma aba (lightbox com <dialog>).
 * Fecha pelo botão X, clicando fora da imagem ou com a tecla Esc.
 * Sem JS, o link continua abrindo a imagem normalmente.
 */
export function initMembershipLightbox() {
  const dialog = document.querySelector('[data-lightbox]');
  const trigger = document.querySelector('[data-lightbox-open]');
  if (!dialog || !trigger || typeof dialog.showModal !== 'function') return;

  const closeBtn = dialog.querySelector('[data-lightbox-close]');

  const close = () => {
    if (!dialog.open) return;
    dialog.classList.add('is-closing');
    const finish = () => {
      dialog.classList.remove('is-closing');
      dialog.close();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else setTimeout(finish, 200);
  };

  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    dialog.showModal();
    document.documentElement.classList.add('has-lightbox');
    closeBtn?.focus();
  });

  closeBtn?.addEventListener('click', close);

  // Clique no fundo escuro (fora da imagem e do botão) fecha
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  // Esc: anima o fechamento em vez de fechar seco
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('has-lightbox');
    trigger.focus();
  });
}
