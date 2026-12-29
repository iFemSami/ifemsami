// ---- Sparkle stars on background canvas ----
(function () {
  const c = document.getElementById('stars');
  if (!c) return;
  const ctx = c.getContext('2d');
  let w, h, stars = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    w = c.width = innerWidth * devicePixelRatio;
    h = c.height = innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    const count = Math.round((innerWidth * innerHeight) / 26000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 1.3 + 0.4,
      big: Math.random() > 0.86,
      a: Math.random() * 0.6 + 0.25,
      p: Math.random() * Math.PI * 2,
      s: Math.random() * 0.015 + 0.005,
      vy: -(Math.random() * 0.12 + 0.03)
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of stars) {
      const alpha = s.a * (0.55 + 0.45 * Math.sin(s.p + t * s.s));
      ctx.fillStyle = 'rgba(225,220,255,' + alpha.toFixed(3) + ')';
      if (s.big) {
        // 4-point glint
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.beginPath();
        const r = s.r * 3.2;
        ctx.moveTo(0, -r * 1.9); ctx.lineTo(r * 0.45, -r * 0.45);
        ctx.lineTo(r * 1.9, 0); ctx.lineTo(r * 0.45, r * 0.45);
        ctx.lineTo(0, r * 1.9); ctx.lineTo(-r * 0.45, r * 0.45);
        ctx.lineTo(-r * 1.9, 0); ctx.lineTo(-r * 0.45, -r * 0.45);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) {
        s.y += s.vy;
        if (s.y < -8) { s.y = innerHeight + 8; s.x = Math.random() * innerWidth; }
      }
    }
    if (!reduce) requestAnimationFrame(draw);
  }

  resize();
  addEventListener('resize', () => { resize(); if (reduce) draw(0); });
  if (reduce) draw(0); else requestAnimationFrame(draw);
})();

// ---- Boot gate ----
(function () {
  const gate = document.getElementById('gate');
  const enter = document.getElementById('enter');
  const profile = document.getElementById('profile');
  const credit = document.querySelector('.credit');

  function openProfile() {
    if (gate.classList.contains('hide')) return;
    gate.classList.add('hide');
    profile.classList.add('show');
    profile.setAttribute('aria-hidden', 'false');
    if (credit) credit.classList.add('show');
    document.body.style.overflow = '';
  }

  enter.addEventListener('click', openProfile);
  enter.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProfile(); }
  });
})();

// ---- Tabs ----
(function () {
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const panels = Array.from(document.querySelectorAll('.tpanel'));
  if (!tabs.length) return;

  function select(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    const id = tab.getAttribute('aria-controls');
    panels.forEach((p) => p.classList.toggle('active', p.id === id));
  }

  tabs.forEach((tab, i) => {
    tab.tabIndex = tab.classList.contains('active') ? 0 : -1;
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
})();

// ---- +18 reveal ----
(function () {
  const btn = document.getElementById('adultBtn');
  const lock = document.getElementById('adultLock');
  const content = document.getElementById('adultContent');
  if (!btn || !lock || !content) return;
  btn.addEventListener('click', () => {
    lock.hidden = true;
    content.hidden = false;
  });
})();

// ---- View counter (local demo count) ----
(function () {
  const el = document.getElementById('views');
  if (!el) return;
  let n = 1;
  try {
    n = parseInt(localStorage.getItem('ifemsami_views') || '0', 10) || 0;
    if (!sessionStorage.getItem('ifemsami_counted')) {
      n += 1;
      sessionStorage.setItem('ifemsami_counted', '1');
      localStorage.setItem('ifemsami_views', String(n));
    }
  } catch (e) { n = 1; }
  el.textContent = String(n);
})();
