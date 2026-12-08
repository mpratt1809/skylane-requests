// BYSKYLANE request site — shared helpers + data layer (Firestore, or local preview mode)
(function () {
  const C = window.SLP_CONFIG || {};
  const FB = 'https://www.gstatic.com/firebasejs/12.10.0/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Same math as the hub's Orders page (cents, shipping taxed with the price, deposit on price only)
  function calc(price, pct, rate, ship) {
    const priceC = Math.max(0, Math.round((Number(price) || 0) * 100));
    const shipC = Math.max(0, Math.round((Number(ship) || 0) * 100));
    const p = Math.min(100, Math.max(0, Number(pct) || 0));
    const depC = Math.round(priceC * p / 100);
    const taxC = Math.round((priceC + shipC) * (Number(rate) || 0) / 100);
    const balC = priceC + shipC - depC + taxC;
    return { price: priceC / 100, ship: shipC / 100, deposit: depC / 100, tax: taxC / 100, balance: balC / 100, total: (priceC + shipC + taxC) / 100 };
  }

  const FUL = {
    dropoff:  { label: 'Local drop-off', when: 'when Sky drops it off' },
    shipping: { label: 'Shipping', when: 'before it ships' },
    digital:  { label: 'Digital delivery', when: 'before the files are sent' }
  };
  const KIND = { print: 'Custom print', painting: 'Custom painting', clothing: 'Cropped bloom tee', other: 'Something else' };

  let toastTimer;
  function toast(msg) {
    let t = $('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // Header + footer
  function chrome(active) {
    const top = $('top'), foot = $('foot');
    if (top) top.innerHTML = `<header class="topbar"><a href="index.html" class="mark" aria-label="byskylane home"></a>
      <nav><a href="index.html" class="${active === 'home' ? 'on' : ''}">home</a><a href="index.html#how">how it works</a><a href="index.html#faq">faq</a><a href="request.html" class="cta">start a request</a></nav></header>`;
    if (foot) foot.innerHTML = `<footer><img src="assets/wordmark-cream.png" alt="byskylane"/>
      <p>Questions? <a href="mailto:${esc(C.email)}">${esc(C.email)}</a> · Instagram <b>${esc(C.instagram)}</b></p>
      <p>Prints also on Etsy: ${esc(C.etsy)}</p></footer>`;
  }

  // ── Storage ──────────────────────────────────────────────
  const LS = 'slp_requests_v1', LSP = 'slp_photos_v1_';
  const lsGet = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  const lsSet = v => localStorage.setItem(LS, JSON.stringify(v));
  const randId = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  const refCode = () => 'REQ-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');

  const Store = {
    mode: C.firebase ? 'cloud' : 'demo', db: null, fs: null, ready: null,
    init() {
      if (this.ready) return this.ready;
      this.ready = (async () => {
        if (this.mode !== 'cloud') return;
        try {
          const app = await import(FB + 'firebase-app.js'); this.fs = await import(FB + 'firebase-firestore.js');
          this.db = this.fs.getFirestore(app.initializeApp(C.firebase));
        } catch (e) { console.warn('Firebase unavailable', e); this.mode = 'offline'; }
      })();
      return this.ready;
    },
    async create(req, photos) {
      await this.init();
      if (this.mode === 'cloud') {
        const fs = this.fs, ref = fs.doc(fs.collection(this.db, 'requests'));
        await fs.setDoc(ref, { ...req, created_at: fs.serverTimestamp() });
        let failed = 0;
        for (let i = 0; i < photos.length; i++) {
          try { await fs.setDoc(fs.doc(this.db, 'requests', ref.id, 'photos', String(i)), { data: photos[i], n: i }); } catch (e) { failed++; console.warn(e); }
        }
        return { id: ref.id, failedPhotos: failed };
      }
      if (this.mode === 'offline') throw new Error('offline');
      const id = randId(), all = lsGet(); all[id] = { ...req, created_ms: Date.now() }; lsSet(all);
      try { localStorage.setItem(LSP + id, JSON.stringify(photos)); } catch (e) { return { id, failedPhotos: photos.length }; }
      return { id, failedPhotos: 0 };
    },
    async get(id) {
      await this.init();
      if (this.mode === 'cloud') {
        const snap = await this.fs.getDoc(this.fs.doc(this.db, 'requests', id));
        if (!snap.exists()) return null; const d = snap.data();
        return { id, ...d, created_ms: d.created_at && d.created_at.toMillis ? d.created_at.toMillis() : Date.now() };
      }
      if (this.mode === 'offline') throw new Error('offline');
      const r = lsGet()[id]; return r ? { id, ...r } : null;
    },
    async claim(id, method) {
      await this.init();
      if (this.mode === 'cloud') {
        await this.fs.updateDoc(this.fs.doc(this.db, 'requests', id), { claimed_at: this.fs.serverTimestamp(), claimed_method: method }); return;
      }
      const all = lsGet(); if (all[id]) { all[id].claimed_at = Date.now(); all[id].claimed_method = method; lsSet(all); }
    }
  };

  // Optional email-me ping (no photos, no address)
  async function notify(req, id) {
    if (!C.notifyUrl) return;
    try {
      await fetch(C.notifyUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ subject: 'New byskylane request ' + req.ref, name: req.name, email: req.email, type: KIND[req.kind], delivery: FUL[req.fulfillment].label, description: req.desc, status_link: new URL('status.html?id=' + id, location.href).href }) });
    } catch (e) { /* silent — the request itself already saved */ }
  }

  // Shrink a photo so it fits comfortably in a database record
  function shrink(file, max = 1000) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        let w = img.naturalWidth, h = img.naturalHeight, q = 0.72, scale = Math.min(1, max / Math.max(w, h)), out = '';
        for (let i = 0; i < 6; i++) {
          const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          out = c.toDataURL('image/jpeg', q); if (out.length < 600000) break; scale *= 0.8; q = Math.max(0.5, q - 0.06);
        }
        URL.revokeObjectURL(url); out.length < 760000 ? resolve(out) : reject(new Error('too big'));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  window.SLP = { C, $, esc, money, calc, FUL, KIND, toast, chrome, Store, notify, shrink, refCode };
})();
