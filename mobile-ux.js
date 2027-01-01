/* Adds the mobile-only controls used by mobile-ux.css */
(() => {
  'use strict';
  const topStart = document.querySelector('.topbar-start');
  const home = document.getElementById('view-overview');
  const nav = document.querySelector('.mobile-nav');
  if (!topStart || !home || !nav) return;
  const make = (id, cls) => {
    const b = document.createElement('button');
    b.type = 'button'; b.id = id; b.className = cls;
    return b;
  };

  const actions = make('ux-more-actions', 'icon-btn ux-only');
  actions.textContent = '⋯';
  actions.setAttribute('aria-expanded', 'false');
  actions.addEventListener('click', () => {
    const open = document.querySelector('.topbar').classList.toggle('ux-open');
    actions.setAttribute('aria-expanded', String(open));
  });
  topStart.appendChild(actions);

  const showMore = make('ux-show-more', 'btn btn-soft btn-block ux-only');
  home.appendChild(showMore);

  const navMore = make('ux-nav-more', 'nav-item ux-only');
  navMore.innerHTML = '<span>☰</span><small></small>';
  navMore.addEventListener('click', () => document.getElementById('btn-mobile-menu').click());
  nav.appendChild(navMore);

  const label = () => {
    const ar = document.documentElement.lang !== 'en';
    const all = home.classList.contains('ux-all');
    showMore.textContent = all ? (ar ? 'عرض أقل' : 'Show less') : (ar ? 'عرض المزيد' : 'Show more');
    navMore.querySelector('small').textContent = ar ? 'المزيد' : 'More';
    actions.setAttribute('aria-label', ar ? 'أدوات إضافية' : 'More actions');
  };
  showMore.addEventListener('click', () => { home.classList.toggle('ux-all'); label(); });
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  label();
})();
