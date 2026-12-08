// BYSKYLANE request site — shared helpers + data layer (Firestore, or local preview mode)
(function () {
  const C = window.SLP_CONFIG || {};
  const FB = 'https://www.gstatic.com/firebasejs/12.10.0/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Quote math (cents). Tax applies to price + process video + shipping.
  // Orders at or under C.fullPayMax are paid in full up front; bigger ones use a deposit %.
  const isFull = (price) => (Number(price) || 0) <= (C.fullPayMax || 500);
  function calc(price, pct, rate, ship, video, full) {
    const priceC = Math.max(0, Math.round((Number(price) || 0) * 100));
    const vidC = Math.max(0, Math.round((Number(video) || 0) * 100));
    const shipC = Math.max(0, Math.round((Number(ship) || 0) * 100));
    const taxC = Math.round((priceC + vidC + shipC) * (Number(rate) || 0) / 100);
    const totalC = priceC + vidC + shipC + taxC;
    const p = Math.min(100, Math.max(0, Number(pct) || 0));
    const dueC = full ? totalC : Math.round((priceC + vidC) * p / 100);   // what's due now (deposit = % of price + video)
    return { price: priceC / 100, video: vidC / 100, ship: shipC / 100, tax: taxC / 100, total: totalC / 100, due: dueC / 100, balance: (totalC - dueC) / 100, full: !!full };
  }
  // Rebuild the numbers for a saved quote
  const quoteOf = r => calc(r.quote_price, r.quote_pct, r.quote_rate, r.quote_ship, r.quote_video, r.quote_full != null ? r.quote_full : isFull(r.quote_price));

  const FUL = {
    dropoff:  { label: 'Artist delivery', when: 'when Sky delivers it' },
    shipping: { label: 'Shipping', when: 'before it ships' },
    digital:  { label: 'Digital delivery', when: 'before the files are sent' }
  };
  const KIND = { print: 'Custom digital print', painting: 'Custom painting', clothing: 'Bloom tee', other: 'Something else' };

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
    // Live updates: calls cb(request|null) now and whenever Sky changes something
    watch(id, cb, onErr) {
      if (this.mode === 'cloud') {
        const d = this.fs.doc(this.db, 'requests', id);
        return this.fs.onSnapshot(d, snap => { if (!snap.exists()) return cb(null); const x = snap.data(); cb({ id, ...x, created_ms: x.created_at && x.created_at.toMillis ? x.created_at.toMillis() : Date.now() }); }, onErr);
      }
      const push = () => { const r = lsGet()[id]; cb(r ? { id, ...r } : null); };
      push(); window.addEventListener('storage', push); const t = setInterval(push, 4000); return () => { clearInterval(t); window.removeEventListener('storage', push); };
    },
    async claim(id, method, req) {
      await this.init();
      if (this.mode === 'cloud') {
        await this.fs.updateDoc(this.fs.doc(this.db, 'requests', id), { claimed_at: this.fs.serverTimestamp(), claimed_method: method });
      } else {
        const all = lsGet(); if (all[id]) { all[id].claimed_at = Date.now(); all[id].claimed_method = method; lsSet(all); } window.dispatchEvent(new Event('storage'));
      }
      // Tell Sky so she can check Venmo/Zelle (the claim is saved either way; a failed email never blocks it)
      if (req && C.notifySky && C.skyEmail) {
        const ref = req.ref || '', q = req.quote_price != null ? quoteOf(req) : null;
        Mail.send({ to: C.skyEmail, name: 'Sky', ref, link: C.hubUrl || '', button: 'Open the request inbox', subject: (req.name || 'A customer') + ' says they paid — ' + ref, headline: 'Payment to confirm',
          message: (req.name || 'A customer') + ' says they sent ' + (q ? money(q.due) + ' ' : '') + 'by ' + method + ' for ' + ref + '.\n\nCheck ' + method + ' for ' + ref + ' in the memo. Once you see it, tap “payment received” on the request to start the order.' }).catch(() => {});
      }
    }
  };

  // ── Email through EmailJS (free plan). Silent no-op until the three IDs are in config.js ──
  const Mail = {
    on() { const e = C.emailjs || {}; return !!(e.serviceId && e.templateId && e.publicKey); },
    async send(p) {
      if (!this.on() || !p.to) return false;
      try {
        const e = C.emailjs;
        const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ service_id: e.serviceId, template_id: e.templateId, user_id: e.publicKey, template_params: {
            to_email: p.to, to_name: p.name || '', subject: p.subject, headline: p.headline, message: p.message, link: p.link || '', button_label: p.button || 'View my request', ref: p.ref || '' } }) });
        return r.ok;
      } catch (err) { console.warn('email failed', err); return false; }
    }
  };
  // New request: confirmation to the customer (with their private link) + a heads-up to Sky
  async function notify(req, id) {
    const link = new URL('status.html?id=' + id, location.href).href, first = (req.name || '').split(' ')[0] || 'there';
    const jobs = [Mail.send({ to: req.email, name: req.name, ref: req.ref, link, button: 'View my request', subject: 'We got your request ' + req.ref + ' — byskylane',
      headline: 'We got your request!',
      message: 'Hi ' + first + ',\n\nThanks for your request (' + req.ref + '). Sky will review it and send your quote within ' + C.replyWindow + '. Nothing is charged until you say yes.\n\nThis is your private link. Keep it, and we’ll email you at every step, so you won’t need to keep checking:' })];
    if (C.notifySky && C.skyEmail) jobs.push(Mail.send({ to: C.skyEmail, name: 'Sky', ref: req.ref, link: C.hubUrl || link, button: 'Open the request inbox', subject: 'New request ' + req.ref + ' from ' + req.name,
      headline: 'New request ' + req.ref, message: req.name + ' sent a ' + (KIND[req.kind] || 'request') + ' (' + (FUL[req.fulfillment] || {}).label + (req.video ? ', wants a process video' : '') + ').\n\n' + String(req.desc || '').slice(0, 300) }));
    await Promise.all(jobs);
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

  window.SLP = { C, $, esc, money, calc, quoteOf, isFull, FUL, KIND, toast, chrome, Store, notify, Mail, shrink, refCode };
})();
