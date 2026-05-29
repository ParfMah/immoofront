/* ================================================================
   UTILS.JS — Client API + Auth + Helpers — ImmoPrestige
   ================================================================ */

/* ── API BASE ── */
const API_BASE = (() => {
  const host = location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return 'http://localhost:5000/api';
  return 'https://immo-platform-backend.onrender.com/api'; // ← Mettre à jour avec votre URL Render
})();

/* ── CLIENT API ── */
const API = {
  _token: () => localStorage.getItem('access_token'),

  async req(method, path, body, isForm) {
    const headers = {};
    if (!isForm) headers['Content-Type'] = 'application/json';
    const tok = this._token();
    if (tok) headers['Authorization'] = `Bearer ${tok}`;
    try {
      const r = await fetch(API_BASE + path, {
        method,
        headers,
        body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
      });
      if (r.status === 401) {
        const data = await r.json();
        if (data.expired) {
          const refreshed = await Auth.tryRefresh();
          if (refreshed) return API.req(method, path, body, isForm);
        }
        return data;
      }
      return await r.json();
    } catch (e) {
      console.error('API error:', e);
      return { success: false, message: 'Erreur réseau. Vérifiez votre connexion.' };
    }
  },

  get:    (p)    => API.req('GET',    p),
  post:   (p, b) => API.req('POST',   p, b),
  put:    (p, b) => API.req('PUT',    p, b),
  patch:  (p, b) => API.req('PATCH',  p, b),
  del:    (p)    => API.req('DELETE', p),
  upload: (p, f) => API.req('POST',   p, f, true),

  auth: {
    login:              b => API.post('/auth/login', b),
    register:           b => API.post('/auth/register', b),
    me:                 () => API.get('/auth/me'),
    refresh:            () => API.post('/auth/refresh-token', { refreshToken: localStorage.getItem('refresh_token') }),
    logout:             () => Promise.resolve(),
    forgotPassword:     b => API.post('/auth/forgot-password', b),
    resetPassword:      b => API.post('/auth/reset-password', b),
    changePassword:     b => API.post('/auth/change-password', b),
    verifyEmail:        t => API.get('/auth/verify-email?token=' + t),
    resendVerification: b => API.post('/auth/resend-verification', b),
  },

  properties: {
    list:         p  => API.get('/properties?' + new URLSearchParams(p || {}).toString()),
    get:          id => API.get('/properties/' + id),
    getBySlug:    s  => API.get('/properties/slug/' + s),
    create:       b  => API.post('/properties', b),
    update:    (id,b) => API.put('/properties/' + id, b),
    updateStatus:(id,b)=>API.patch('/properties/'+id+'/status',b),
    uploadImages:(id,f)=>API.upload('/properties/'+id+'/images',f),
    toggleFav:    id => API.post('/properties/' + id + '/favorite'),
    favorites:    () => API.get('/properties/me/favorites'),
    mine:         () => API.get('/properties/me/properties'),
    similar:      id => API.get('/properties/' + id + '/similar'),
  },

  applications: {
    create:       b  => API.post('/applications', b),
    mine:         () => API.get('/applications/me'),
    all:          p  => API.get('/applications?' + new URLSearchParams(p || {}).toString()),
    get:          id => API.get('/applications/' + id),
    updateStatus:(id,b)=>API.patch('/applications/'+id+'/status',b),
    cancel:       id => API.patch('/applications/'+id+'/cancel'),
    score:     (id,b) => API.patch('/applications/'+id+'/score',b),
    assign:    (id,b) => API.patch('/applications/'+id+'/assign',b),
  },

  documents: {
    upload:    (f,data) => {
      const fd = new FormData();
      fd.append('file', f);
      if (data) Object.entries(data).forEach(([k,v]) => fd.append(k, v));
      return API.upload('/documents', fd);
    },
    mine:      () => API.get('/documents/me'),
    all:       () => API.get('/documents'),
    forApp: appId => API.get('/documents/application/'+appId),
    verify:    id => API.patch('/documents/'+id+'/verify'),
    del:       id => API.del('/documents/'+id),
  },

  reservations: {
    create:       b  => API.post('/reservations', b),
    mine:         () => API.get('/reservations/me'),
    all:          p  => API.get('/reservations?' + new URLSearchParams(p||{}).toString()),
    get:          id => API.get('/reservations/' + id),
    confirmPayment:(id,b)=>API.patch('/reservations/'+id+'/confirm-payment',b),
    cancel:    (id,b) => API.patch('/reservations/'+id+'/cancel',b),
  },

  rib: {
    create:    b  => API.post('/rib', b),
    all:       () => API.get('/rib'),
    mine:      () => API.get('/rib/me'),
    get:       id => API.get('/rib/' + id),
    markPaid:  id => API.patch('/rib/'+id+'/paid'),
    regen:     id => API.post('/rib/'+id+'/regenerate'),
  },

  messages: {
    conversations: () => API.get('/messages'),
    unread:        () => API.get('/messages/unread'),
    create:        b  => API.post('/messages', b),
    messages:      id => API.get('/messages/'+id+'/messages'),
    send:       (id,b) => API.post('/messages/'+id+'/messages', b),
    markRead:      id => API.patch('/messages/'+id+'/read'),
  },

  notifications: {
    list:      p  => API.get('/notifications?' + new URLSearchParams(p||{}).toString()),
    unread:    () => API.get('/notifications/unread'),
    markRead:  id => API.patch('/notifications/'+id+'/read'),
    markAllRead:() => API.patch('/notifications/read-all'),
    del:       id => API.del('/notifications/'+id),
    clearRead: () => API.del('/notifications/read'),
  },

  contact: {
    send: b => API.post('/contact', b),
  },

  admin: {
    stats:           () => API.get('/admin/dashboard'),
    pendingProps:    () => API.get('/admin/properties/pending'),
    validateProp: (id,b) => API.patch('/admin/properties/'+id+'/validate', b),
    logs:            p  => API.get('/admin/security-logs?' + new URLSearchParams(p||{}).toString()),
    report:          p  => API.get('/admin/report?' + new URLSearchParams(p||{}).toString()),
  },

  cms: {
    content:    s  => API.get('/cms?' + (s ? 'section='+s : '')),
    update:     b  => API.post('/cms', b),
    bulk:       b  => API.put('/cms/bulk', b),
  },
};

window.API = API;
window.API_BASE = API_BASE;

/* ================================================================
   AUTH — Gestion session
   ================================================================ */
const Auth = {
  getUser:  () => { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } },
  getToken: () => localStorage.getItem('access_token'),
  isAuth:   () => !!localStorage.getItem('access_token'),
  isAdmin:  () => ['admin','manager'].includes(Auth.getUser()?.role),
  isOwner:  () => Auth.getUser()?.role === 'owner',

  save(data) {
    if (data.accessToken)  localStorage.setItem('access_token',  data.accessToken);
    if (data.refreshToken) localStorage.setItem('refresh_token', data.refreshToken);
    if (data.user)         localStorage.setItem('user', JSON.stringify(data.user));
  },

  async tryRefresh() {
    const rt = localStorage.getItem('refresh_token');
    if (!rt) return false;
    try {
      const r = await fetch(API_BASE + '/auth/refresh-token', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ refreshToken: rt }),
      });
      const data = await r.json();
      if (data.success && data.data?.accessToken) {
        localStorage.setItem('access_token', data.data.accessToken);
        if (data.data.refreshToken) localStorage.setItem('refresh_token', data.data.refreshToken);
        return true;
      }
    } catch {}
    return false;
  },

  logout() {
    ['access_token','refresh_token','user'].forEach(k => localStorage.removeItem(k));
    location.href = '/pages/login.html';
  },

  requireAuth(redirect = '/pages/login.html') {
    if (!this.isAuth()) { location.href = redirect; return false; }
    return true;
  },

  requireAdmin(redirect = '/pages/dashboard.html') {
    if (!this.isAdmin()) { location.href = redirect; return false; }
    return true;
  },

  async syncUser() {
    if (!this.isAuth()) return;
    try {
      const r = await API.auth.me();
      if (r.success && r.data) {
        localStorage.setItem('user', JSON.stringify(r.data));
        return r.data;
      }
    } catch {}
    return null;
  },

  init() {
    const user     = this.getUser();
    const avatar   = document.getElementById('userAvatar');
    const nameEl   = document.getElementById('userName');
    const userMenu = document.getElementById('userMenuWrap');
    const guestMenu= document.getElementById('guestMenuWrap');

    if (user) {
      if (avatar) {
        if (user.avatar_url) avatar.innerHTML = `<img src="${user.avatar_url}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
        else avatar.textContent = (user.first_name?.[0] || 'U').toUpperCase();
      }
      if (nameEl) nameEl.textContent = user.first_name || '';
      if (userMenu)  userMenu.style.display  = 'flex';
      if (guestMenu) guestMenu.style.display = 'none';

      // Badge admin
      const adminLink = document.querySelector('[data-admin-only]');
      if (adminLink) adminLink.style.display = this.isAdmin() ? '' : 'none';
    } else {
      if (userMenu)  userMenu.style.display  = 'none';
      if (guestMenu) guestMenu.style.display = 'flex';
    }

    document.querySelectorAll('[data-action="logout"]').forEach(btn => {
      btn.addEventListener('click', () => Auth.logout());
    });

    // Notif badge
    if (this.isAuth()) this._loadNotifCount();
  },

  async _loadNotifCount() {
    try {
      const r = await API.notifications.unread();
      if (r.success) {
        const badge = document.getElementById('notifBadge');
        if (badge && r.data?.count > 0) {
          badge.textContent = r.data.count > 9 ? '9+' : r.data.count;
          badge.style.display = 'flex';
        }
      }
    } catch {}
  },
};

window.Auth = Auth;

/* ================================================================
   UTILS — Fonctions utilitaires
   ================================================================ */
const Utils = {
  fmtPrice(n, type) {
    if (!n && n !== 0) return '—';
    return new Intl.NumberFormat('fr-FR').format(n) + ' €' + (type === 'rent' ? '/mois' : '');
  },

  fmtDate(d, opts) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', opts || { day:'2-digit', month:'short', year:'numeric' });
  },

  relativeDate(d) {
    if (!d) return '—';
    const diff = Date.now() - new Date(d).getTime();
    const mins  = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days  = Math.floor(diff / 86400000);
    if (mins < 1)   return 'À l\'instant';
    if (mins < 60)  return `Il y a ${mins} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7)   return `Il y a ${days}j`;
    return Utils.fmtDate(d);
  },

  btnLoad(btn, loading) {
    if (!btn) return;
    btn.disabled = loading;
    const t = btn.querySelector('.btn-txt');
    const l = btn.querySelector('.btn-ldr');
    if (t) t.style.display = loading ? 'none' : 'inline';
    if (l) l.style.display = loading ? 'inline' : 'none';
    else if (!t) btn.textContent = loading ? '⏳ Chargement…' : (btn.dataset.origText || btn.textContent);
    if (loading && !btn.dataset.origText) btn.dataset.origText = btn.textContent;
  },

  slugify(s) {
    return (s||'').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  },

  /* Prix d'un bien selon son type (MongoDB camelCase ou snake_case) */
  propPrice(p) {
    const price = p.rentPrice || p.rent_price || p.colocRentPerPerson || p.coloc_rent_per_person || p.salePrice || p.sale_price;
    const type  = p.transactionType || p.transaction_type;
    return Utils.fmtPrice(price, type === 'sale' ? '' : 'rent');
  },

  propCard(p, basePath = '') {
    const type   = p.transactionType || p.transaction_type || '';
    const price  = Utils.propPrice(p);
    const img    = p.coverImage || p.cover_image || p.images?.[0]
                   || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80';
    const slug   = p.slug || p._id || p.id;
    const city   = p.city || '';
    const neigh  = p.neighborhood || '';
    const surf   = p.surface;
    const rooms  = p.rooms;
    const beds   = p.bedrooms;
    const badge  = type === 'sale' ? 'Vente' : type === 'colocation' ? 'Colocation' : 'Location';
    const badgeColor = type === 'sale' ? '#d4af37' : type === 'colocation' ? '#8b5cf6' : '#22c55e';
    const listing = p.listingType || p.listing_type;
    const premium = listing === 'featured' || listing === 'premium';
    return `
      <a href="${basePath}property-detail.html?slug=${slug}" class="prop-card${premium?' prop-card--featured':''}">
        <div class="prop-card__img">
          <img src="${img}" alt="${p.title||''}" loading="lazy"
               onerror="this.src='https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80'">
          <div class="prop-card__badge"><span class="badge badge-ok">🟢 Disponible</span></div>
          <div class="prop-card__type" style="background:${badgeColor}">${badge}</div>
          ${premium ? '<div class="prop-card__premium">⭐ Premium</div>' : ''}
          <button class="prop-card__fav js-fav" data-id="${p._id||p.id||''}" onclick="event.preventDefault();toggleFav(this)">🤍</button>
        </div>
        <div class="prop-card__body">
          <div class="prop-card__price">${price}</div>
          <h3 class="prop-card__title">${p.title||''}</h3>
          <p class="prop-card__loc">📍 ${city}${neigh?' · '+neigh:''}</p>
          <div class="prop-card__feats">
            ${surf  ? `<span class="prop-card__feat">📐 ${surf}m²</span>` : ''}
            ${rooms ? `<span class="prop-card__feat">🏠 ${rooms} pièce${rooms>1?'s':''}</span>` : ''}
            ${beds  ? `<span class="prop-card__feat">🛏 ${beds} ch.</span>` : ''}
          </div>
          <div class="prop-card__cta"><span class="prop-card__cta-lbl">Voir le bien →</span></div>
        </div>
      </a>`;
  },

  skeleton(n = 6) {
    return Array(n).fill(`
      <div class="prop-card prop-card--skeleton">
        <div class="prop-card__img" style="background:#1e1e3a;animation:pulse 1.4s ease infinite alternate;"></div>
        <div class="prop-card__body">
          <div style="height:18px;background:#1e1e3a;border-radius:6px;margin-bottom:10px;animation:pulse 1.4s ease infinite alternate;"></div>
          <div style="height:14px;background:#1e1e3a;border-radius:6px;width:70%;animation:pulse 1.4s ease infinite alternate;"></div>
        </div>
      </div>`).join('');
  },

  emptyState(msg = 'Aucun résultat', sub = '') {
    return `<div class="empty-state" style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#9898b8">
      <div style="font-size:48px;margin-bottom:16px">🏠</div>
      <p style="font-size:18px;font-weight:600;margin-bottom:8px;color:#eeeef5">${msg}</p>
      ${sub ? `<p style="font-size:14px">${sub}</p>` : ''}
    </div>`;
  },

  async confirm(title, msg, okTxt = 'Confirmer', danger = false) {
    return new Promise(resolve => {
      const ov = document.createElement('div');
      Object.assign(ov.style, { position:'fixed',inset:0,background:'rgba(0,0,0,.75)',zIndex:'99995',display:'flex',alignItems:'center',justifyContent:'center',padding:'20px',backdropFilter:'blur(8px)' });
      ov.innerHTML = `<div style="background:#141428;border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:32px;max-width:min(400px,calc(100vw - 40px));width:100%;box-shadow:0 30px 80px rgba(0,0,0,.6);font-family:'DM Sans',sans-serif"><h3 style="font-size:18px;font-weight:700;margin-bottom:12px;color:#eeeef5">${title}</h3><p style="color:#9898b8;font-size:14px;line-height:1.6;margin-bottom:24px">${msg}</p><div style="display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap"><button id="_no" style="padding:10px 20px;border-radius:50px;border:1px solid rgba(255,255,255,.08);background:transparent;cursor:pointer;font-size:14px;font-weight:600;color:#9898b8;font-family:inherit">Annuler</button><button id="_yes" style="padding:10px 20px;border-radius:50px;border:none;cursor:pointer;font-size:14px;font-weight:700;font-family:inherit;background:${danger?'#ef4444':'linear-gradient(135deg,#c9a96e,#a07840)'};color:${danger?'white':'#07070f'}">${okTxt}</button></div></div>`;
      document.body.appendChild(ov);
      ov.querySelector('#_no').onclick  = () => { ov.remove(); resolve(false); };
      ov.querySelector('#_yes').onclick = () => { ov.remove(); resolve(true); };
      ov.addEventListener('click', e => { if (e.target === ov) { ov.remove(); resolve(false); } });
    });
  },
};

window.Utils = Utils;

/* ── Favori toggle global ── */
async function toggleFav(btn) {
  if (!Auth.isAuth()) { Toast.show('Connectez-vous pour ajouter aux favoris.','warning'); return; }
  const id = btn.dataset.id;
  if (!id) return;
  const r = await API.properties.toggleFav(id);
  if (r.success) {
    btn.textContent = r.data?.is_favorite ? '❤️' : '🤍';
    Toast.show(r.data?.is_favorite ? 'Ajouté aux favoris.' : 'Retiré des favoris.', 'success', 2000);
  }
}
window.toggleFav = toggleFav;
