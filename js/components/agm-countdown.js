/**
 * Annual General Meeting ticket: days left until the meeting week starts.
 * Dates come from data-start / data-end on [data-agm-countdown] (Vancouver time).
 */
export function initAgmCountdown() {
  const box = document.querySelector('[data-agm-countdown]');
  if (!box) return;
  const number = box.querySelector('[data-agm-countdown-number]');
  const label = box.querySelector('[data-agm-countdown-label]');
  const start = new Date(box.dataset.start);
  const end = new Date(box.dataset.end);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;

  function render() {
    const now = new Date();
    if (now >= end) {
      number.textContent = '2027';
      label.textContent = 'Thank you, Vancouver';
      return;
    }
    if (now >= start) {
      number.textContent = 'Now';
      label.textContent = 'Happening this week';
      return;
    }
    const days = Math.ceil((start - now) / 86400000);
    number.textContent = String(days);
    label.textContent = days === 1 ? 'day to go' : 'days to go';
  }

  render();
  // Keeps the number right when the page stays open past midnight.
  window.setInterval(render, 60 * 60 * 1000);
}
