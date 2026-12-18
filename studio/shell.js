// Studio shell: mobile drawer and breadcrumb that follows the active view.
(() => {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('menu-toggle');
  const scrim = document.getElementById('sidebar-scrim');
  const crumb = document.querySelector('header > span strong');
  if (!sidebar || !toggle || !scrim) return;
  const mobile = matchMedia('(max-width: 900px)');

  const setOpen = open => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    scrim.hidden = !open;
    if (open) sidebar.querySelector('.nav.active, .nav')?.focus();
  };

  toggle.addEventListener('click', () => setOpen(!document.body.classList.contains('menu-open')));
  scrim.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setOpen(false); toggle.focus(); }
  });
  sidebar.addEventListener('click', e => {
    if (mobile.matches && e.target.closest('.nav')) setOpen(false);
  });
  mobile.addEventListener('change', () => setOpen(false));

  // Breadcrumb mirrors the label of the active navigation item.
  const syncCrumb = () => {
    const label = sidebar.querySelector('.nav.active .nav-label')?.textContent;
    if (crumb && label) crumb.textContent = label;
  };
  new MutationObserver(syncCrumb).observe(sidebar, { subtree: true, attributes: true, attributeFilter: ['class'] });
  syncCrumb();
})();
