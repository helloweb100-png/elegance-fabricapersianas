const WHATSAPP = "523313493100"; // Única fuente del número (con lada 52). Vacía = se ocultan los botones de WhatsApp.
const TELEFONO_VISIBLE = "33 1349 3100";

/* Elegance · Fábrica de Persianas — «La luz a tu medida»
   Vanilla JS + canvas 2D. Sin librerías. Todo contenido es visible aunque este archivo falle. */
(() => {
  'use strict';

  /* ---------- Utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const root = document.documentElement;
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tieneWA = /^\d{10,15}$/.test(WHATSAPP);
  const waURL = m => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;
  const prog = el => { const r = el.getBoundingClientRect(); const d = r.height - innerHeight; return d > 0 ? clamp(-r.top / d) : (r.top < 0 ? 1 : 0); };
  const cerca = (el, m = 200) => { const r = el.getBoundingClientRect(); return r.bottom > -m && r.top < innerHeight + m; };

  /* ---------- WhatsApp y teléfono ---------- */
  function iniciarWA() {
    const digitos = TELEFONO_VISIBLE.replace(/\D/g, '');
    $$('[data-tel]').forEach(el => { el.textContent = TELEFONO_VISIBLE; });
    $$('[data-tel-link]').forEach(a => { a.href = 'tel:+52' + digitos; });
    $$('[data-wa]').forEach(a => {
      if (tieneWA) { a.href = waURL(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; }
      else if (a.hasAttribute('data-tel')) { a.href = 'tel:+52' + digitos; }
      else { a.hidden = true; }
    });
    if (!tieneWA) {
      root.classList.add('sin-wa');
      const li = $('[data-wa-li]'); if (li) li.hidden = true;
      const der = $('.cotiza__der'); if (der) der.hidden = true;
    }
  }

  /* ---------- Cargador ---------- */
  function iniciarCargador() {
    const n = $('#cargaN'); const c = $('#cargador');
    if (!n || !c) return;
    const t0 = performance.now();
    (function tick(now) {
      const k = clamp((now - t0) / 1600);
      n.textContent = String(Math.round(k * 100)).padStart(3, '0');
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
    c.addEventListener('animationend', e => { if (e.animationName === 'salida' || e.animationName === 'fundir') { c.style.display = 'none'; root.classList.remove('cargando'); } });
    setTimeout(() => { root.classList.remove('cargando'); c.style.display = 'none'; }, 2600);
  }

  /* ---------- Revelados con respaldo por geometría ---------- */
  function iniciarReveal() {
    const els = $$('[data-rv], .eleg');
    $$('[data-rv="stagger"]').forEach(p => Array.from(p.children).forEach((c, i) => c.style.setProperty('--i', i)));
    const revelar = el => el.classList.add('in');
    if (!('IntersectionObserver' in window)) { els.forEach(revelar); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
    let pend = false;
    const geo = () => {
      pend = false;
      els.forEach(el => {
        if (el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * .96 && r.bottom > 0) { revelar(el); io.unobserve(el); }
      });
    };
    const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(geo); } };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    setTimeout(geo, 2000); setTimeout(geo, 4500);
    addEventListener('load', () => setTimeout(geo, 300));
  }

  /* ---------- Ventana viva (hero y «Un día completo») ---------- */
  function crearVentana(el) {
    const cristal = $('.ventana__cristal', el);
    const cielos = $$('.cielo', el);
    const sol = $('.sol', el), luna = $('.luna', el), est = $('.estrellas', el);
    let W = 300, H = 400;
    const medir = () => {
      H = cristal.clientHeight || H; W = cristal.clientWidth || W;
      el.style.setProperty('--h', (H / 18).toFixed(2) + 'px');
    };
    medir();
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(cristal); else addEventListener('resize', medir);
    const C = [0, .33, .66, 1];
    return {
      el, cristal,
      pintar(t, ap) {
        for (let i = 0; i < 4; i++) cielos[i].style.opacity = clamp(1 - Math.abs(t - C[i]) / .33).toFixed(3);
        const noche = smooth(.8, 1, t);
        const sx = (.12 + t * .76) * W;
        const sy = (.70 - Math.sin(Math.min(t / .8, 1) * Math.PI) * .52) * H;
        sol.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-50%)`;
        sol.style.opacity = (1 - noche).toFixed(3);
        luna.style.opacity = noche.toFixed(3);
        est.style.opacity = noche.toFixed(3);
        el.style.setProperty('--t', t.toFixed(3));
        el.style.setProperty('--n', noche.toFixed(3));
        el.style.setProperty('--ap', ap.toFixed(3));
      }
    };
  }

  const ventanas = $$('[data-ventana]').map(crearVentana);
  const vHero = ventanas[0];
  const vDia = ventanas[1];

  /* ---------- Hero ---------- */
  const hero = { el: $('#inicio'), txt: $('#heroTxt'), vent: $('#heroVent'), ap: .5, manual: null, timer: 0, nx: 0, ny: 0, rx: 0, ry: 0, vis: true };

  function iniciarCordon() {
    const cu = $('.cordon__cuenta'); if (!cu || !vHero) return;
    let arrastra = false;
    const soltar = () => { clearTimeout(hero.timer); hero.timer = setTimeout(() => { hero.manual = null; }, 2500); };
    cu.addEventListener('pointerdown', e => { arrastra = true; try { cu.setPointerCapture(e.pointerId); } catch (_) {} clearTimeout(hero.timer); e.preventDefault(); });
    cu.addEventListener('pointermove', e => {
      if (!arrastra) return;
      const r = vHero.cristal.getBoundingClientRect();
      hero.manual = clamp(((e.clientY - r.top) / r.height - .16) / .5);
    });
    const fin = () => { if (arrastra) { arrastra = false; soltar(); } };
    cu.addEventListener('pointerup', fin); cu.addEventListener('pointercancel', fin);
    cu.addEventListener('keydown', e => {
      const k = e.key; let d = 0;
      if (k === 'ArrowDown' || k === 'ArrowRight') d = .12; else if (k === 'ArrowUp' || k === 'ArrowLeft') d = -.12;
      else if (k === 'Home') { hero.manual = 0; soltar(); e.preventDefault(); return; }
      else if (k === 'End') { hero.manual = 1; soltar(); e.preventDefault(); return; }
      if (d) { hero.manual = clamp((hero.manual == null ? hero.ap : hero.manual) + d); soltar(); e.preventDefault(); }
    });
  }

  function iniciarPolvo() {
    const c = $('#polvo'); if (!c) return null;
    const ctx = c.getContext('2d'); if (!ctx) return null;
    let w = 0, h = 0, dpr = 1, ps = [];
    const crear = () => {
      const n = innerWidth < 768 ? 35 : 70;
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2, a: .15 + Math.random() * .45,
        vx: 4 + Math.random() * 9, vy: -(6 + Math.random() * 16), ph: Math.random() * 6.28, fr: .8 + Math.random() * 1.6
      }));
    };
    const medir = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      crear();
    };
    medir(); addEventListener('resize', medir);
    let last = 0;
    return {
      draw(now) {
        const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
        const t = now / 1000;
        ctx.clearRect(0, 0, w, h);
        const cr = c.getBoundingClientRect();
        const vr = vHero.el.getBoundingClientRect();
        const vx = vr.left - cr.left, vy = vr.top - cr.top, vw = vr.width || 1, vh = vr.height || 1;
        for (const p of ps) {
          p.x += (p.vx + Math.sin(t * .7 + p.ph) * 8) * dt; p.y += p.vy * dt;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          if (p.x > w + 10) p.x = -10;
          const fx = (p.x - vx) / vw, fy = (p.y - vy) / vh, ty = clamp((fy + .14) / 1.3);
          const dentro = fy > -.14 && fy < 1.16 && fx > -.34 + .30 * ty && fx < .18 + .48 * ty;
          const tw = .6 + .4 * Math.sin(t * p.fr + p.ph);
          const a = clamp(p.a * tw * (dentro ? 1.7 : 1), 0, .85);
          ctx.fillStyle = `rgba(255,194,122,${a.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (dentro ? 1.5 : 1), 0, 6.283); ctx.fill();
        }
      }
    };
  }

  function actualizarHero(now, y) {
    const r = hero.el.getBoundingClientRect();
    hero.vis = r.bottom > 0 && r.top < innerHeight;
    if (!hero.vis) return;
    const t = now / 1000;
    const tc = .165 + .165 * Math.sin(t * 2 * Math.PI / 28 - Math.PI / 2);
    const objetivo = hero.manual != null ? hero.manual : .06 + .86 * (.5 + .5 * Math.sin(t * 2 * Math.PI / 10 - Math.PI / 2));
    hero.ap = hero.manual != null ? lerp(hero.ap, objetivo, .35) : lerp(hero.ap, objetivo, .08);
    vHero.pintar(tc, hero.ap);
    // Inclinación 3D
    let trx, tr_y;
    if (fino) { trx = -hero.ny * 6; tr_y = hero.nx * 6; }
    else { trx = Math.cos(t / 3.1) * 2; tr_y = Math.sin(t / 2.4) * 3; }
    hero.rx = lerp(hero.rx, trx, .06); hero.ry = lerp(hero.ry, tr_y, .06);
    vHero.el.style.setProperty('--rx', hero.rx.toFixed(2));
    vHero.el.style.setProperty('--ry', hero.ry.toFixed(2));
    // Parallax y desvanecido
    hero.vent.style.transform = `translate3d(0,${(-y * .25).toFixed(1)}px,0)`;
    hero.txt.style.opacity = (1 - clamp(y / (innerHeight * .8)) * .6).toFixed(3);
  }

  /* ---------- Marquesina ---------- */
  function iniciarMarquesina() {
    const filas = $$('[data-marq]').map(el => ({ el, track: $('.marq__track', el), anim: null }));
    return (vel) => {
      if (rm) return;
      const rate = 1 + Math.min(Math.abs(vel) * .35, 7);
      const sk = clamp(vel * .35, -6, 6);
      filas.forEach((f, i) => {
        if (!f.anim && f.track.getAnimations) f.anim = f.track.getAnimations()[0] || null;
        if (f.anim) f.anim.playbackRate = rate;
        f.el.style.setProperty('--sk', ((i ? -1 : 1) * sk).toFixed(2) + 'deg');
      });
    };
  }

  /* ---------- Manifiesto ---------- */
  function iniciarManifiesto() {
    const sec = $('#manifiesto'), esc = $('.manif__escena'), ws = $$('.w', sec), lk = $('#manifLk');
    let ultimo = -1;
    return () => {
      if (rm || !cerca(sec, 100)) return;
      const p = prog(sec);
      if (Math.abs(p - ultimo) < .0006) return;
      ultimo = p;
      esc.style.setProperty('--p', p.toFixed(4));
      const q = clamp((p - .05) / .8), n = ws.length;
      ws.forEach((w, i) => {
        const k = clamp(q * n - i);
        w.style.setProperty('--wo', (.14 + .86 * k).toFixed(3));
        w.style.setProperty('--wk', k.toFixed(3));
      });
      lk.style.setProperty('--lk', clamp((p - .9) / .08).toFixed(3));
    };
  }

  /* ---------- Catálogo en riel ---------- */
  function iniciarCatalogo() {
    const sec = $('#modelos'), track = $('#track'), corr = $('#rielCorr'), n = $('#catN'), barra = $('#catBarra');
    const cards = $$('.tarj', track);
    let pinned = false, dist = 0;
    const medir = () => {
      pinned = innerWidth >= 900 && !rm;
      sec.classList.toggle('pin', pinned);
      if (pinned) {
        sec.style.height = '';
        track.style.transform = '';
        dist = Math.max(0, track.offsetWidth - innerWidth);
        sec.style.height = (dist + innerHeight) + 'px';
      } else {
        sec.style.height = ''; track.style.transform = '';
        cards.forEach(c => c.style.removeProperty('--px'));
      }
    };
    medir();
    addEventListener('resize', medir);
    addEventListener('load', () => { medir(); setTimeout(medir, 600); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    let ultimo = -1;
    return () => {
      if (!pinned || !cerca(sec, 100)) return;
      const p = prog(sec);
      if (Math.abs(p - ultimo) < .0003) return;
      ultimo = p;
      const x = -p * dist;
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      corr.style.backgroundPosition = `${x.toFixed(1)}px 50%`;
      cards.forEach(c => {
        const r = c.getBoundingClientRect();
        const cc = (r.left + r.width / 2 - innerWidth / 2) / innerWidth;
        c.style.setProperty('--px', (-cc * r.width * .07).toFixed(1) + 'px');
      });
      n.textContent = String(Math.min(6, Math.floor(p * 6) + 1)).padStart(2, '0');
      barra.style.transform = `scaleX(${p.toFixed(3)})`;
    };
  }

  /* ---------- Capas interactivas ---------- */
  function iniciarCapas() {
    const sec = $('#capas'), img = $('#capasImg'), card = $('#capasCard');
    const hots = $$('.hot', sec), lista = $$('.capas__lista button', sec);
    const tit = $('#capasT'), txt = $('#capasX'), num = $('#capasNum'), cta = $('#capasCta');
    let idx = 0, timer = 0, manual = false, visible = false;
    const datos = lista.map(b => ({ t: b.dataset.t, x: b.dataset.x }));
    const programar = () => {
      clearTimeout(timer);
      if (manual || !visible || document.hidden || rm) return;
      timer = setTimeout(() => ir((idx + 1) % hots.length), 5000);
    };
    function ir(i, usuario) {
      if (usuario) { manual = true; sec.classList.add('manual'); clearTimeout(timer); }
      const cambio = i !== idx;
      idx = i;
      const h = hots[i];
      img.style.setProperty('--ox', h.style.left); img.style.setProperty('--oy', h.style.top);
      img.style.setProperty('--zs', rm ? '1' : '1.5');
      hots.forEach((x, j) => x.classList.toggle('on', j === i));
      lista.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
      const pintar = () => {
        tit.textContent = datos[i].t; txt.textContent = datos[i].x;
        num.textContent = `${String(i + 1).padStart(2, '0')} / ${String(datos.length).padStart(2, '0')}`;
        const msg = `Hola, me interesa la combinación con ${datos[i].t}. Quiero cotizar.`;
        cta.dataset.wa = msg; if (tieneWA) cta.href = waURL(msg);
        card.classList.remove('sale');
      };
      if (cambio && !rm) { card.classList.add('sale'); setTimeout(pintar, 320); } else pintar();
      programar();
    }
    hots.forEach((h, i) => h.addEventListener('click', () => ir(i, true)));
    lista.forEach((b, i) => b.addEventListener('click', () => ir(i, true)));
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; programar(); }, { threshold: .3 }).observe(sec);
    document.addEventListener('visibilitychange', programar);
  }

  /* ---------- Un día completo ---------- */
  function iniciarDia() {
    const pista = $('#diaPista'), reloj = $('#reloj'), pasos = $$('.paso');
    const apPts = [.2, .55, .35, .98];
    let ultimo = -1, activo = -1;
    const aplicar = t => {
      const f = t * 3, i = Math.min(2, Math.floor(f));
      const ap = lerp(apPts[i], apPts[i + 1], f - i);
      vDia.pintar(t, ap);
      const min = Math.round(420 + t * 900);
      reloj.textContent = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
      const a = Math.round(t * 3);
      if (a !== activo) { activo = a; pasos.forEach((p, k) => p.classList.toggle('on', k === a)); }
    };
    if (rm) { aplicar(.33); return () => {}; }
    return () => {
      if (!cerca(pista, 100)) return;
      const p = prog(pista);
      if (Math.abs(p - ultimo) < .0005) return;
      ultimo = p;
      aplicar(clamp(p / .96));
    };
  }

  /* ---------- Galería + lightbox ---------- */
  function iniciarGaleria() {
    const sec = $('#galeria'), cols = $$('.gal__col', sec);
    const mq = window.matchMedia('(min-width: 1024px)');
    const par = () => {
      if (rm || !mq.matches) { cols.forEach(c => { c.style.transform = ''; }); return; }
      if (!cerca(sec, 300)) return;
      const r = sec.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
      cols.forEach(c => { c.style.transform = `translate3d(0,${((p - .5) * parseFloat(c.dataset.v)).toFixed(1)}px,0)`; });
    };

    const lb = $('#lb'); if (!lb || typeof lb.showModal !== 'function') return par;
    const im = $('#lbImg'), cont = $('#lbC'), cap = $('#lbT');
    const botones = $$('.gal__b', sec).sort((a, b) => a.dataset.n - b.dataset.n);
    const items = botones.map(b => ({ b, img: $('img', b), cap: $('figcaption', b.parentElement).textContent }));
    let idx = 0, opener = null;
    const poner = i => {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      im.src = it.img.currentSrc || it.img.src; im.alt = it.img.alt;
      im.width = it.img.naturalWidth || it.img.width; im.height = it.img.naturalHeight || it.img.height;
      cont.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      cap.textContent = it.cap;
    };
    const flip = (rect, entrando, fin) => {
      if (rm || !im.animate) { if (fin) fin(); return; }
      const l = im.getBoundingClientRect();
      if (!rect || !l.width) { if (fin) fin(); return; }
      const f = `translate(${rect.left - l.left}px,${rect.top - l.top}px) scale(${rect.width / l.width},${rect.height / l.height})`;
      im.style.transformOrigin = '0 0';
      const kf = entrando ? [{ transform: f, opacity: .5 }, { transform: 'none', opacity: 1 }] : [{ transform: 'none', opacity: 1 }, { transform: f, opacity: 0 }];
      const a = im.animate(kf, { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
      a.onfinish = () => { a.cancel(); im.style.transformOrigin = ''; if (fin) fin(); };
    };
    const abrir = i => {
      opener = items[i].b; poner(i);
      lb.showModal();
      const rect = items[i].img.getBoundingClientRect();
      const go = () => flip(rect, true);
      (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(go);
    };
    let cerrando = false;
    const cerrar = () => {
      if (cerrando) return; cerrando = true;
      const rect = items[idx].img.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < innerHeight;
      flip(visible ? rect : null, false, () => { lb.close(); cerrando = false; if (opener) opener.focus({ preventScroll: true }); });
    };
    const mover = d => {
      if (rm || !im.animate) { poner(idx + d); return; }
      const a = im.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-d * 30}px)` }], { duration: 160, fill: 'both' });
      a.onfinish = () => {
        poner(idx + d); a.cancel();
        im.animate([{ opacity: 0, transform: `translateX(${d * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
      };
    };
    botones.forEach((b, i) => b.addEventListener('click', () => abrir(i)));
    $('#lbX').addEventListener('click', cerrar);
    $('#lbP').addEventListener('click', () => mover(-1));
    $('#lbN').addEventListener('click', () => mover(1));
    lb.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
    lb.addEventListener('click', e => { if (e.target === lb) cerrar(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mover(-1); else if (e.key === 'ArrowRight') mover(1); });
    let sx = null;
    lb.addEventListener('pointerdown', e => { sx = e.clientX; });
    lb.addEventListener('pointerup', e => { if (sx == null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 60) mover(d < 0 ? 1 : -1); });
    return par;
  }

  /* ---------- Proceso (cordón que se dibuja) ---------- */
  function iniciarProceso() {
    const cont = $('#procPasos'), svg = $('#procSvg'), base = $('#procBase'), trazo = $('#procTrazo'), cuenta = $('#procCuenta');
    const pasos = $$('.pp', cont);
    let len = 1, fr = [], listo = false, ultimo = -1;
    const construir = () => {
      const sr = svg.getBoundingClientRect();
      const W = Math.max(1, sr.width), H = Math.max(1, sr.height);
      const horiz = innerWidth >= 1024, amp = 6;
      svg.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
      let d;
      if (horiz) {
        const y = H / 2, n = 16, seg = W / n; d = `M0 ${y}`;
        for (let i = 0; i < n; i++) d += ` Q ${(i * seg + seg / 2).toFixed(1)} ${y + (i % 2 ? -amp : amp)} ${((i + 1) * seg).toFixed(1)} ${y}`;
      } else {
        const x = W / 2, n = Math.max(2, Math.round(H / 70)), seg = H / n; d = `M${x} 0`;
        for (let i = 0; i < n; i++) d += ` Q ${x + (i % 2 ? -amp : amp)} ${(i * seg + seg / 2).toFixed(1)} ${x} ${((i + 1) * seg).toFixed(1)}`;
      }
      base.setAttribute('d', d); trazo.setAttribute('d', d);
      len = trazo.getTotalLength() || 1;
      trazo.style.strokeDasharray = len;
      fr = pasos.map(p => { const nr = $('.nodo', p).getBoundingClientRect(); return horiz ? (nr.left + nr.width / 2 - sr.left) / W : (nr.top + nr.height / 2 - sr.top) / H; });
      listo = true; ultimo = -1;
      if (rm) dibujar(1);
    };
    const dibujar = p => {
      trazo.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
      const pt = trazo.getPointAtLength(len * p);
      cuenta.setAttribute('cx', pt.x.toFixed(1)); cuenta.setAttribute('cy', pt.y.toFixed(1));
      pasos.forEach((el, i) => el.classList.toggle('on', p >= (fr[i] || 0) - .03));
    };
    construir();
    if ('ResizeObserver' in window) new ResizeObserver(construir).observe(cont); else addEventListener('resize', construir);
    return () => {
      if (rm || !listo || !cerca(cont, 100)) return;
      const r = cont.getBoundingClientRect();
      const p = clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .4));
      if (Math.abs(p - ultimo) < .001) return;
      ultimo = p; dibujar(p);
    };
  }

  /* ---------- Abre la cortina ---------- */
  function iniciarAbre() {
    const pista = $('#abrePista'), esc = $('.abre__escena'), marco = $('#abreMarco'), txt = $('#abreTxt');
    let ultimo = -1;
    return () => {
      if (rm || !cerca(pista, 100)) return;
      const p = prog(pista);
      if (Math.abs(p - ultimo) < .0005) return;
      ultimo = p;
      const e = ease(clamp(p / .55));
      esc.style.setProperty('--e2', e.toFixed(4));
      marco.style.inset = `${(9 * (1 - e)).toFixed(2)}vh ${(7 * (1 - e)).toFixed(2)}vw`;
      marco.style.borderRadius = (32 * (1 - e)).toFixed(1) + 'px';
      marco.style.setProperty('--ez', (1.2 - .2 * clamp(p / .8)).toFixed(3));
      const tx = clamp((p - .55) / .4);
      txt.style.setProperty('--tx', tx.toFixed(3));
      txt.style.pointerEvents = tx < .2 ? 'none' : '';
    };
  }

  /* ---------- FAQ ---------- */
  function iniciarFaq() {
    $$('.fq').forEach(d => {
      const s = $('summary', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (d.open && d.classList.contains('ab')) {
          d.classList.remove('ab');
          setTimeout(() => { if (!d.classList.contains('ab')) d.open = false; }, rm ? 0 : 500);
        } else {
          d.open = true;
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('ab')));
        }
      });
    });
  }

  /* ---------- Cotizador ---------- */
  function iniciarForm() {
    const form = $('#form'); if (!form) return;
    const fs = $$('.cot__f', form), barra = $$('.cot__barra i', form);
    const N = $('#pasoN'), atras = $('#atras'), sig = $('#sig'), env = $('#enviar'), err = $('#err'), vista = $('#vistaT');
    const nombre = $('#nombre'), ancho = $('#ancho'), alto = $('#alto'), coment = $('#coment');
    let paso = 1;
    const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
    const mensaje = () => {
      const nom = nombre.value.trim();
      const mods = $$('input[name="modelo"]:checked', form).map(i => i.value);
      const e = $('input[name="espacio"]:checked', form);
      const an = ancho.value.trim(), al = alto.value.trim(), co = coment.value.trim().replace(/\s+/g, ' ');
      let m = nom ? `Hola, soy ${nom}. Quiero cotizar ` : 'Hola, quiero cotizar ';
      if (!mods.length) m += 'persianas/cortinas';
      else if (mods.length === 1 && mods[0] === 'Aún no sé') m += 'persianas/cortinas (aún no sé qué modelo)';
      else m += lista(mods);
      m += e ? (e.value === 'Otro' ? ' para otro espacio.' : ` para mi ${e.value.toLowerCase()}.`) : ' para mi ventana.';
      if (an && al) m += ` Medidas aproximadas: ${an} × ${al} cm.`;
      else if (an || al) m += ` Medida aproximada: ${an || al} cm.`;
      if (co) m += ' ' + co;
      return m + ' Los vi en su página de Elegance Fábrica de Persianas.';
    };
    const pintar = () => { vista.textContent = mensaje(); };
    const mostrar = n => {
      paso = n;
      fs.forEach((f, i) => f.classList.toggle('on', i === n - 1));
      barra.forEach((b, i) => b.classList.toggle('on', i < n));
      N.textContent = n;
      atras.hidden = n === 1; sig.hidden = n === 3; env.hidden = n !== 3 || !tieneWA;
      err.textContent = ''; nombre.removeAttribute('aria-invalid');
    };
    sig.addEventListener('click', () => mostrar(Math.min(3, paso + 1)));
    atras.addEventListener('click', () => mostrar(Math.max(1, paso - 1)));
    $$('input[name="modelo"]', form).forEach(i => i.addEventListener('change', () => {
      const no = $('[data-nosé]', form);
      if (i === no && i.checked) $$('input[name="modelo"]', form).forEach(o => { if (o !== no) o.checked = false; });
      else if (i.checked) no.checked = false;
    }));
    form.addEventListener('input', pintar); form.addEventListener('change', pintar);
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (paso < 3) { mostrar(paso + 1); return; }
      if (!nombre.value.trim()) {
        nombre.setAttribute('aria-invalid', 'true');
        err.textContent = 'Dinos tu nombre para saber cómo llamarte.';
        nombre.focus(); return;
      }
      if (!tieneWA) return;
      const w = window.open(waURL(mensaje()), '_blank', 'noopener');
      if (!w) location.href = waURL(mensaje());
    });
    nombre.addEventListener('input', () => { nombre.removeAttribute('aria-invalid'); err.textContent = ''; });
    mostrar(1); pintar();
  }

  /* ---------- Interacciones de puntero ---------- */
  function iniciarPuntero() {
    addEventListener('pointermove', e => {
      hero.nx = (e.clientX / innerWidth - .5) * 2; hero.ny = (e.clientY / innerHeight - .5) * 2;
    }, { passive: true });
    $$('.bt').forEach(b => b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
    if (fino && !rm) $$('.mag').forEach(m => {
      m.addEventListener('pointermove', e => {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .32).toFixed(1)}px)`;
      });
      m.addEventListener('pointerleave', () => { m.style.transform = ''; });
    });
  }

  /* ---------- Encabezado y menú ---------- */
  function iniciarMenu() {
    const burger = $('#burger'), menu = $('#menu');
    const abrir = v => {
      menu.classList.toggle('abierto', v);
      menu.setAttribute('aria-hidden', v ? 'false' : 'true');
      menu.inert = !v;
      burger.setAttribute('aria-expanded', v ? 'true' : 'false');
      burger.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú');
      root.style.overflow = v ? 'hidden' : '';
    };
    burger.addEventListener('click', () => abrir(!menu.classList.contains('abierto')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => abrir(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrir(false); burger.focus(); } });
    addEventListener('resize', () => { if (innerWidth >= 1024) abrir(false); });
    return () => menu.classList.contains('abierto');
  }

  /* ---------- Varios ---------- */
  function iniciarTelas() {
    const cs = ['#E8E0D0', '#D8C3A0', '#3D4048', '#6B4A36', '#FFFFFF', '#7E7F82', '#8CA3B8', '#A98AA4'];
    const is = $$('#telas i'); if (!is.length || rm) return;
    let s = 0;
    setInterval(() => { if (document.hidden) return; s = (s + 1) % cs.length; is.forEach((el, i) => { el.style.setProperty('--c', cs[(i + s) % cs.length]); }); }, 2200);
  }
  function iniciarGlobo() {
    const g = $('#waG'); if (!g || !tieneWA) return;
    setTimeout(() => g.classList.add('ver'), 6000);
    setTimeout(() => g.classList.remove('ver'), 12000);
  }

  /* ---------- Arranque ---------- */
  iniciarWA();
  iniciarCargador();
  iniciarReveal();
  iniciarCordon();
  iniciarFaq();
  iniciarForm();
  iniciarPuntero();
  iniciarTelas();
  iniciarGlobo();
  const menuAbierto = iniciarMenu();
  const polvo = rm ? null : iniciarPolvo();
  const marq = iniciarMarquesina();
  const manif = iniciarManifiesto();
  const cat = iniciarCatalogo();
  iniciarCapas();
  const dia = iniciarDia();
  const gal = iniciarGaleria();
  const proc = iniciarProceso();
  const abre = iniciarAbre();

  const barra = $('#progreso'), cab = $('#cab');
  let lastY = scrollY, vel = 0, dibujado = -1, forzar = true;
  addEventListener('resize', () => { forzar = true; });

  if (rm) {
    vHero.pintar(.15, .4);
  }

  function bucle(now) {
    requestAnimationFrame(bucle);
    if (document.hidden) return;
    const y = scrollY;
    const dy = y - lastY; lastY = y;
    vel = lerp(vel, dy, .12);
    // Barra de progreso y cabecera
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? clamp(y / max).toFixed(4) : 0})`;
    cab.classList.toggle('sol', y > 40);
    if (!menuAbierto()) {
      if (y > 400 && dy > 3 && !cab.matches(':focus-within')) cab.classList.add('oculto');
      else if (dy < -3 || y <= 400) cab.classList.remove('oculto');
    }
    // Hero (animación constante)
    if (!rm) {
      actualizarHero(now, y);
      if (polvo && hero.vis) polvo.draw(now);
    } else { hero.vent.style.transform = ''; }
    // Escenas ligadas al scroll
    if (y !== dibujado || forzar || Math.abs(vel) > .05) {
      dibujado = y; forzar = false;
      marq(vel);
      manif(); cat(); dia(); gal(); proc(); abre();
    }
  }
  requestAnimationFrame(bucle);
})();
