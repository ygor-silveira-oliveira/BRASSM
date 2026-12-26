/** Graduate guide: "I'm interested in…" chips that show where to look in North America. */
export function initGuideFinder() {
  const chips = [...document.querySelectorAll('.guide-finder__chip')];
  const field = document.querySelector('[data-guide-field]');
  const note = document.querySelector('[data-guide-note]');
  if (!chips.length || !field || !note) return;
  const result = field.closest('.guide-finder__result');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
      field.textContent = chip.dataset.field;
      note.textContent = chip.dataset.note;
      // Restart the small entrance animation on each change.
      result.classList.remove('is-changing');
      void result.offsetWidth;
      result.classList.add('is-changing');
    });
  });
}
