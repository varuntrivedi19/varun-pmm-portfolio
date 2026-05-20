/* =====================================================================
   Varun Trivedi — Portfolio app.js
   Theme toggle, scroll reveals, counters, sticky-nav, Tweaks panel
===================================================================== */

(function () {
  'use strict';

  // ------------------ Tweak defaults (persisted via host) ------------------
  // Will be replaced by host when user edits tweaks.
  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "theme": "dark",
    "palette": "amber",
    "fonts": "brutalist",
    "serif": "playfair",
    "hero": "centered"
  }/*EDITMODE-END*/;
  // Allow per-user override via localStorage (theme is the only one that lives there)
  const stored = {};
  try {
    const s = localStorage.getItem('vt_theme');
    if (s === 'light' || s === 'dark') stored.theme = s;
  } catch (e) {}

  const state = { ...TWEAK_DEFAULTS, ...stored };

  function apply() {
    const r = document.documentElement;
    r.setAttribute('data-theme', state.theme);
    r.setAttribute('data-palette', state.palette);
    r.setAttribute('data-fonts', state.fonts);
    r.setAttribute('data-serif', state.serif || 'instrument');
    r.setAttribute('data-hero', state.hero);
  }
  apply();

  // ------------------ Theme toggle (in nav) ------------------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-theme-toggle]');
    if (!t) return;
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    apply();
    try { localStorage.setItem('vt_theme', state.theme); } catch (err) {}
    persist({ theme: state.theme });
  });

  // ------------------ Scroll reveals ------------------
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

  function observeReveals() {
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  // ------------------ Counter animation ------------------
  function animateCounter(el) {
    const target = el.dataset.target;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const dur = parseInt(el.dataset.dur || '1200', 10);
    const fromAttr = el.dataset.from;
    const from = fromAttr !== undefined ? parseFloat(fromAttr) : 0;
    const to = parseFloat(target);
    if (Number.isNaN(to)) return;

    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      // ease-out cubic
      const e = 1 - Math.pow(1 - t, 3);
      const v = from + (to - from) * e;
      el.textContent = prefix + v.toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const cio = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        cio.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  function observeCounters() {
    document.querySelectorAll('[data-counter]').forEach((el) => cio.observe(el));
  }

  // ------------------ Sticky sub-nav active state ------------------
  function initSubnav() {
    const subnav = document.querySelector('.cs-subnav');
    if (!subnav) return;
    const links = Array.from(subnav.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;
    const targets = links
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    function update() {
      const y = window.scrollY + 120;
      let active = targets[0];
      for (const t of targets) {
        if (t.offsetTop <= y) active = t;
      }
      links.forEach((a) => {
        const id = a.getAttribute('href').slice(1);
        a.classList.toggle('active', active && active.id === id);
      });
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  // ------------------ Live time in footer ------------------
  function initLiveTime() {
    const el = document.querySelector('[data-live-time]');
    if (!el) return;
    function tick() {
      const d = new Date();
      const opts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' };
      el.textContent = d.toLocaleTimeString('en-US', opts) + ' IST';
    }
    tick();
    setInterval(tick, 1000);
  }

  // ------------------ Tweaks panel ------------------
  let tweaksOpen = false;
  let tweaksEl = null;

  const PALETTES = {
    violet: { label: 'VIOLET', color: 'oklch(0.70 0.19 290)' },
    green:  { label: 'GREEN',  color: 'oklch(0.78 0.18 145)' },
    amber:  { label: 'AMBER',  color: 'oklch(0.80 0.16 75)' }
  };
  const FONTS = {
    terminal:  { label: 'Geist',             sample: 'Money infrastructure.', stack: '"Geist", sans-serif' },
    editorial: { label: 'Playfair Display',  sample: 'Money infrastructure.', stack: '"Playfair Display", serif' },
    modern:    { label: 'Syne',              sample: 'Money infrastructure.', stack: '"Syne", sans-serif' },
    refined:   { label: 'Plus Jakarta Sans', sample: 'Money infrastructure.', stack: '"Plus Jakarta Sans", sans-serif' },
    brutalist: { label: 'Space Grotesk',     sample: 'Money infrastructure.', stack: '"Space Grotesk", sans-serif' }
  };
  const SERIFS = {
    instrument: { label: 'Instrument Serif', sample: 'money infrastructure', stack: '"Instrument Serif", serif' },
    cormorant:  { label: 'Cormorant Garamond', sample: 'money infrastructure', stack: '"Cormorant Garamond", serif' },
    lora:       { label: 'Lora',              sample: 'money infrastructure', stack: '"Lora", serif' },
    garamond:   { label: 'EB Garamond',       sample: 'money infrastructure', stack: '"EB Garamond", serif' },
    playfair:   { label: 'Playfair Display',  sample: 'money infrastructure', stack: '"Playfair Display", serif' }
  };
  const HEROS = {
    wide:     { label: 'WIDE' },
    split:    { label: 'SPLIT' },
    centered: { label: 'CENTER' }
  };

  function buildTweaks() {
    const el = document.createElement('div');
    el.className = 'tweaks';
    el.innerHTML = `
      <div class="tweaks-head">
        <span class="title">Tweaks</span>
        <button class="close" aria-label="Close">✕</button>
      </div>
      <div class="tweaks-body">
        <div class="tweak-group" data-key="palette">
          <div class="tweak-label">Accent palette</div>
          <div class="tweak-options">
            ${Object.entries(PALETTES).map(([k, v]) => `
              <button class="tweak-opt" data-value="${k}" aria-pressed="${state.palette === k}">
                <span class="swatch" style="background:${v.color}"></span>${v.label}
              </button>`).join('')}
          </div>
        </div>
        <div class="tweak-group" data-key="fonts">
          <div class="tweak-label">Font pairing</div>
          <div class="tweak-font-options">
            ${Object.entries(FONTS).map(([k, v]) => `
              <button class="tweak-font-opt" data-value="${k}" aria-pressed="${state.fonts === k}">
                <span class="tweak-font-sample" style="font-family:${v.stack}">${v.sample}</span>
                <span class="tweak-font-name">${v.label}</span>
              </button>`).join('')}
          </div>
        </div>
        <div class="tweak-group" data-key="serif">
          <div class="tweak-label">Serif accent font</div>
          <div class="tweak-font-options">
            ${Object.entries(SERIFS).map(([k, v]) => `
              <button class="tweak-font-opt" data-value="${k}" aria-pressed="${state.serif === k}">
                <span class="tweak-font-sample" style="font-family:${v.stack};font-style:italic">${v.sample}</span>
                <span class="tweak-font-name">${v.label}</span>
              </button>`).join('')}
          </div>
        </div>
        <div class="tweak-group" data-key="hero">
          <div class="tweak-label">Hero layout (home)</div>
          <div class="tweak-options">
            ${Object.entries(HEROS).map(([k, v]) => `
              <button class="tweak-opt" data-value="${k}" aria-pressed="${state.hero === k}">${v.label}</button>`).join('')}
          </div>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('.close').addEventListener('click', () => {
      closeTweaks();
      try { window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*'); } catch (e) {}
    });
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('.tweak-opt, .tweak-font-opt');
      if (!btn) return;
      const group = btn.closest('.tweak-group');
      const key = group.dataset.key;
      const val = btn.dataset.value;
      state[key] = val;
      apply();
      group.querySelectorAll('.tweak-opt, .tweak-font-opt').forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.value === val);
      });
      persist({ [key]: val });
    });
    return el;
  }

  function openTweaks() {
    if (!tweaksEl) tweaksEl = buildTweaks();
    tweaksEl.classList.add('open');
    tweaksOpen = true;
    const trigger = document.getElementById('tweaks-trigger');
    if (trigger) trigger.style.display = 'none';
  }
  function closeTweaks() {
    if (tweaksEl) tweaksEl.classList.remove('open');
    tweaksOpen = false;
    const trigger = document.getElementById('tweaks-trigger');
    if (trigger) trigger.style.display = '';
  }

  function persist(edits) {
    try { window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*'); } catch (e) {}
  }

  // ------------------ Tweaks trigger button ------------------
  document.addEventListener('openTweaks', () => {
    if (tweaksOpen) {
      closeTweaks();
    } else {
      openTweaks();
    }
  });

  // Listen BEFORE announcing availability
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === '__activate_edit_mode') openTweaks();
    else if (d.type === '__deactivate_edit_mode') closeTweaks();
  });
  try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (e) {}

  // ------------------ Ticker pause on hover ------------------
  function initTicker() {
    const t = document.querySelector('.ticker-track');
    if (!t) return;
    t.addEventListener('mouseenter', () => t.style.animationPlayState = 'paused');
    t.addEventListener('mouseleave', () => t.style.animationPlayState = 'running');
  }

  // ------------------ Init ------------------
  function init() {
    observeReveals();
    observeCounters();
    initSubnav();
    initLiveTime();
    initTicker();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* Kosh gallery — prev/next/dots/keyboard/swipe */
(function () {
  function initGallery() {
    var gallery = document.querySelector('[data-gallery]');
    if (!gallery) return;
    var imgs = gallery.querySelectorAll('.kosh-gallery-img');
    var dots = gallery.querySelectorAll('.kosh-gallery-dot');
    var counter = gallery.querySelector('[data-counter-text]');
    var prevBtn = gallery.querySelector('[data-prev]');
    var nextBtn = gallery.querySelector('[data-next]');
    var total = imgs.length;
    var idx = 0;

    function go(n) {
      idx = (n + total) % total;
      imgs.forEach(function (img, i) {
        img.classList.toggle('active', i === idx);
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === idx);
      });
      if (counter) counter.textContent = (idx + 1) + ' / ' + total;
    }

    prevBtn && prevBtn.addEventListener('click', function () { go(idx - 1); });
    nextBtn && nextBtn.addEventListener('click', function () { go(idx + 1); });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { go(i); });
    });

    // Keyboard navigation when gallery is in view / focused
    document.addEventListener('keydown', function (e) {
      var rect = gallery.getBoundingClientRect();
      var inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;
      if (e.key === 'ArrowLeft') { go(idx - 1); }
      else if (e.key === 'ArrowRight') { go(idx + 1); }
    });

    // Touch swipe
    var startX = 0, startY = 0, moved = false;
    var stage = gallery.querySelector('.kosh-gallery-stage');
    stage.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      moved = false;
    }, { passive: true });
    stage.addEventListener('touchmove', function (e) {
      var dx = e.touches[0].clientX - startX;
      var dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy)) moved = true;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!moved) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) < 40) return;
      if (dx < 0) go(idx + 1);
      else go(idx - 1);
    }, { passive: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGallery);
  } else {
    initGallery();
  }
})();
