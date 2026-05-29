/* ================================================================
   LOADER.JS — Hamburger + Loader + Animations
   Hamburger: positionnement absolu, croix rouge garantie
   ================================================================ */

/* ── PAGE LOADER ── */
const Loader = (() => {
  let el;
  const get = () => el || (el = document.getElementById('page-loader'));
  const hide = () => { const e = get(); if (e) e.classList.add('hidden'); };
  const show = () => { const e = get(); if (e) e.classList.remove('hidden'); };
  const init = () => {
    document.readyState === 'complete' ? setTimeout(hide, 200) : window.addEventListener('load', () => setTimeout(hide, 200));
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a) return;
      const h = a.getAttribute('href') || '';
      if (!h || h.startsWith('#') || h.startsWith('javascript') || h.startsWith('mailto') || h.startsWith('tel') || h.startsWith('http') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); show(); setTimeout(() => location.href = h, 120);
    });
    window.addEventListener('pageshow', e => { if (e.persisted) hide(); });
  };
  return { init, show, hide };
})();

/* ── HAMBURGER (positionnement absolu — croix rouge 100% fiable) ── */
const MobileMenu = (() => {
  let open = false;

  const els = () => ({
    btn: document.getElementById('hamburger'),
    nav: document.getElementById('mobileNav'),
  });

  const openMenu = () => {
    const { btn, nav } = els();
    if (!btn || !nav) return;
    open = true;
    btn.classList.add('open');
    nav.classList.add('open');
    document.body.style.overflow = 'hidden';
    btn.setAttribute('aria-expanded', 'true');
  };

  const closeMenu = () => {
    const { btn, nav } = els();
    if (!btn || !nav) return;
    open = false;
    btn.classList.remove('open');
    nav.classList.remove('open');
    document.body.style.overflow = '';
    btn.setAttribute('aria-expanded', 'false');
  };

  const toggle = () => open ? closeMenu() : openMenu();

  const init = () => {
    const { btn, nav } = els();
    if (!btn) { console.warn('[Menu] #hamburger manquant'); return; }
    if (!nav) { console.warn('[Menu] #mobileNav manquant'); return; }

    btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });

    nav.querySelectorAll('.mobile-nav-link, .mobile-nav-actions a').forEach(l => {
      l.addEventListener('click', () => setTimeout(closeMenu, 80));
    });

    nav.addEventListener('click', e => { if (e.target === nav) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) closeMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 768 && open) closeMenu(); });
  };

  return { init, open: openMenu, close: closeMenu, toggle };
})();

/* ── SCROLL HEADER ── */
const HeaderScroll = (() => {
  const init = () => {
    const h = document.getElementById('siteHeader');
    if (!h) return;
    const update = () => h.classList.toggle('scrolled', scrollY > 30);
    update();
    window.addEventListener('scroll', update, { passive: true });
  };
  return { init };
})();

/* ── ACTIVE LINKS ── */
const NavActive = (() => {
  const init = () => {
    const file = location.pathname.split('/').pop().split('?')[0] || 'index.html';
    document.querySelectorAll('.nav-a, .mobile-nav-link').forEach(a => {
      const href = (a.getAttribute('href') || '').split('?')[0];
      const f = href.split('/').pop() || 'index.html';
      const isHome = ['/', 'index.html', './index.html', '../index.html'].includes(href) || f === 'index.html';
      const curHome = !file || file === 'index.html';
      if ((isHome && curHome) || (!isHome && f && f === file)) a.classList.add('active');
    });
  };
  return { init };
})();

/* ── SCROLL ANIMATIONS ── */
const ScrollAnim = (() => {
  const init = () => {
    if (!('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    document.querySelectorAll('.anim').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = 'opacity .55s ease, transform .55s ease';
      obs.observe(el);
    });
  };
  return { init };
})();

/* ── TOAST ── */
const Toast = {
  show(msg, type = 'info', ms = 3500) {
    let box = document.getElementById('_toasts');
    if (!box) {
      box = Object.assign(document.createElement('div'), { id: '_toasts' });
      Object.assign(box.style, { position:'fixed', top:`calc(var(--header-h,70px) + 12px)`, right:'16px', zIndex:'99990', display:'flex', flexDirection:'column', gap:'10px', maxWidth:'min(360px,calc(100vw - 32px))' });
      document.body.appendChild(box);
    }
    const c = { success:['rgba(34,197,94,.12)','#22c55e','rgba(34,197,94,.2)'], error:['rgba(239,68,68,.12)','#fc8181','rgba(239,68,68,.2)'], warning:['rgba(245,158,11,.12)','#f59e0b','rgba(245,158,11,.2)'], info:['rgba(96,165,250,.12)','#60a5fa','rgba(96,165,250,.2)'] }[type] || [,'#60a5fa',];
    const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
    const t = document.createElement('div');
    Object.assign(t.style, { background:c[0], color:c[1], border:`1px solid ${c[2]}`, padding:'12px 16px', borderRadius:'12px', fontSize:'14px', fontWeight:'500', display:'flex', alignItems:'center', gap:'10px', boxShadow:'0 8px 28px rgba(0,0,0,.4)', cursor:'pointer', fontFamily:'DM Sans,sans-serif' });
    t.innerHTML = `<span>${icons[type]||'ℹ️'}</span><span style="flex:1">${msg}</span><span style="opacity:.5;font-size:18px">×</span>`;
    t.onclick = () => t.remove();
    box.appendChild(t);
    setTimeout(() => { t.style.transition='.3s ease'; t.style.opacity='0'; t.style.transform='translateX(20px)'; setTimeout(() => t.remove(), 300); }, ms);
  }
};

/* ── USER MENU TOGGLE ── */
const UserMenu = (() => {
  const init = () => {
    const btn = document.getElementById('userMenuBtn');
    const drop = document.getElementById('userMenuDrop');
    if (!btn || !drop) return;
    btn.addEventListener('click', e => { e.stopPropagation(); drop.classList.toggle('open'); });
    document.addEventListener('click', () => drop.classList.remove('open'));
  };
  return { init };
})();

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  Loader.init();
  MobileMenu.init();
  HeaderScroll.init();
  NavActive.init();
  ScrollAnim.init();
  UserMenu.init();
});

window.Loader = Loader;
window.Toast = Toast;
window.MobileMenu = MobileMenu;
