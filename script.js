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

(function () {
  const grid = document.getElementById('albumGrid');
  if (!grid) return;
  const TREE = 'https://api.github.com/repos/iFemSami/ifemsami/git/trees/main?recursive=1';
  const RAW = 'https://raw.githubusercontent.com/iFemSami/ifemsami/main/';
  const IMG = /\.(jpe?g|png|gif|webp|avif)$/i;
  const FALLBACK = ['img/banner.jpg', 'img/avatar.jpg'];

  function stem(name) { return name.replace(/\.[^.]+$/, ''); }
  function isNsfw(name) { return /^18/i.test(stem(name)); }

  function addShards(glass) {
    const wrap = glass.querySelector('.shards');
    if (!wrap) return;
    const N = 8;
    for (let k = 0; k < N; k++) {
      const a0 = (k / N) * Math.PI * 2;
      const a1 = ((k + 1) / N) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      const x0 = (50 + Math.cos(a0) * 90).toFixed(1);
      const y0 = (50 + Math.sin(a0) * 90).toFixed(1);
      const x1 = (50 + Math.cos(a1) * 90).toFixed(1);
      const y1 = (50 + Math.sin(a1) * 90).toFixed(1);
      const s = document.createElement('i');
      s.style.clipPath = 'polygon(50% 50%, ' + x0 + '% ' + y0 + '%, ' + x1 + '% ' + y1 + '%)';
      s.style.setProperty('--dx', (Math.cos(am) * 70).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(am) * 70).toFixed(0) + 'px');
      s.style.setProperty('--rot', ((k % 2 ? 1 : -1) * (25 + (k * 13) % 40)) + 'deg');
      s.style.setProperty('--d', (k * 0.025).toFixed(3) + 's');
      wrap.appendChild(s);
    }
  }

  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbClose = document.getElementById('lightboxClose');
  let lastFocus = null;

  function openLightbox(src, alt) {
    if (!lb || !lbImg) return;
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  [grid, lb].forEach((el) => {
    if (!el) return;
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('dragstart', (e) => e.preventDefault());
  });
  grid.addEventListener('selectstart', (e) => e.preventDefault());
  if (lb) {
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target === lbClose) closeLightbox();
    });
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  function render(items) {
    grid.textContent = '';
    const frag = document.createDocumentFragment();
    items.forEach((item, i) => {
      const nsfw = isNsfw(item.name);
      const alt = nsfw ? '18+ photo' : stem(item.name);
      const card = document.createElement('div');
      card.className = 'album-item' + (nsfw ? ' nsfw' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', (nsfw ? '18+ photo' : alt) + '. Open in viewer.');
      card.style.setProperty('--i', i);

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = alt;
      img.loading = 'lazy';
      img.draggable = false;
      card.appendChild(img);

      const isBroken = () => card.classList.contains('broken');

      card.addEventListener('click', () => {
        if (nsfw && !isBroken()) return;
        openLightbox(item.src, alt);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (nsfw && !isBroken()) { breakGlass(); return; }
        openLightbox(item.src, alt);
      });

      let breakGlass = () => {};

      if (nsfw) {
        const glass = document.createElement('span');
        glass.className = 'glass';
        glass.setAttribute('aria-hidden', 'true');
        glass.innerHTML =
          '<span class="glass-face">' +
            '<svg class="glass-lock" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' +
            '<span class="glass-text">18+<small>Hover or tap to break the glass</small></span>' +
          '</span><span class="shards"></span>';
        addShards(glass);

        breakGlass = () => {
          if (isBroken()) return;
          card.classList.add('broken');
        };
        card.addEventListener('mouseenter', breakGlass);
        glass.addEventListener('click', (e) => {
          e.stopPropagation();
          breakGlass();
        });
        card.appendChild(glass);
      }
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  async function load() {
    let files = [];
    try {
      const res = await fetch(TREE);
      if (res.ok) {
        const data = await res.json();
        files = (data.tree || [])
          .filter((f) => f.type === 'blob' && IMG.test(f.path) && !/^img\/(avatar|banner)\./i.test(f.path))
          .map((f) => ({ name: f.path.split('/').pop(), path: f.path }));
      }
    } catch (e) { files = []; }
    if (!files.length) {
      render(FALLBACK.map((src) => ({ src, name: src.split('/').pop() })));
      return;
    }
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    render(files.map((f) => ({
      src: RAW + f.path.split('/').map(encodeURIComponent).join('/'),
      name: f.name,
    })));
  }

  load();
})();

(function () {
  const VIDEO_ID = 'kjyk2maXrUo';
  const host = document.getElementById('bgm');
  if (!host) return;
  let player = null;
  let ready = false;
  let wantPlay = false;

  function wishPlay() {
    wantPlay = true;
    if (ready && player && player.playVideo) player.playVideo();
  }

  const enter = document.getElementById('enter');
  if (enter) {
    enter.addEventListener('click', wishPlay);
    enter.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') wishPlay();
    });
  }

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('bgm', {
      width: '1',
      height: '1',
      videoId: VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        playsinline: 1,
        loop: 1,
        playlist: VIDEO_ID,
        rel: 0
      },
      events: {
        onReady: function (e) {
          ready = true;
          e.target.setVolume(40);
          if (wantPlay) e.target.playVideo();
        },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.ENDED) {
            e.target.seekTo(0);
            e.target.playVideo();
          }
        }
      }
    });
  };

  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
})();

(function () {
  const el = document.getElementById('views');
  if (!el) return;
  const BASE = 5391;
  const COUNTER = 'ifemsami.github.io/visitors';
  let seen = false;
  try { seen = sessionStorage.getItem('ifem-seen') === '1'; } catch (e) {}
  fetch('https://abacus.jasoncameron.dev/' + (seen ? 'get/' : 'hit/') + COUNTER)
    .then((r) => { if (!r.ok) throw new Error('bad'); return r.json(); })
    .then((d) => {
      if (typeof d.value !== 'number') throw new Error('bad');
      el.textContent = d.value;
      if (!seen) { try { sessionStorage.setItem('ifem-seen', '1'); } catch (e) {} }
    })
    .catch(() => { el.textContent = BASE; });
})();
