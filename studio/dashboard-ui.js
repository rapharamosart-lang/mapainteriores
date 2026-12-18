'use strict';
// Filtros do dashboard em forma de chips: espelham o select original, que continua sendo a fonte do filtro.
(() => {
  const select = document.getElementById('dashboard-filter');
  const chips = document.querySelectorAll('.dash-chip');
  if (!select || !chips.length) return;
  const sync = () => chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.filter === select.value)));
  chips.forEach(chip => chip.addEventListener('click', () => {
    select.value = chip.dataset.filter;
    select.dispatchEvent(new Event('change'));
    sync();
  }));
  select.addEventListener('change', sync);
  sync();
})();
