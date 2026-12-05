/* =========================================================
   FRENCHKISS DJ — interactions
   Nav · reveal · booth sound · booking · forms
   ========================================================= */
(function () {
  'use strict';


  /* bookings land on WhatsApp */
  const WHATSAPP = '233504343113';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── year ─────────────────────────────────────────────── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── header + mobile nav ──────────────────────────────── */
  const header = $('#site-header');
  const menuBtn = $('#menu-btn');
  const nav = $('#main-nav');

  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── reveal on scroll ─────────────────────────────────── */
  const revealTargets = $$(
    '.section-head, .platform, .release-card, .about-figure, .standfirst, .about-body > p, .stats, .booking-copy, .booking-form, .newsletter-inner > *'
  );

  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealTargets.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--d', (i % 4) * 60 + 'ms');
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealTargets.forEach((el) => io.observe(el));
  }


  /* ── form helpers ─────────────────────────────────────── */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setStatus(el, message, ok) {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('ok', Boolean(ok));
  }

  function focusField(form, name) {
    const field = form.elements.namedItem(name);
    if (field && typeof field.focus === 'function') field.focus();
  }

  /* booking */
  const bookingForm = $('#booking-form');
  const bookingStatus = $('#booking-status');

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = $('.form-submit', bookingForm);
      const label = btn ? $('.btn-label', btn) : null;
      const data = Object.fromEntries(new FormData(bookingForm).entries());

      if (data.website) return; // honeypot
      const name = String(data.name || '').trim();
      const email = String(data.email || '').trim();
      const message = String(data.message || '').trim();

      if (name.length < 2) { setStatus(bookingStatus, 'Please add your name.'); focusField(bookingForm, 'name'); return; }
      if (!EMAIL_RE.test(email)) { setStatus(bookingStatus, 'Please add a valid email address.'); focusField(bookingForm, 'email'); return; }
      if (message.length < 10) { setStatus(bookingStatus, 'Tell us a little more about the event (10+ characters).'); focusField(bookingForm, 'message'); return; }

      const date = String(data.date || '').trim();
      const venue = String(data.venue || '').trim();
      const type = String(data.type || 'Club night');
      const budget = String(data.budget || '').trim();

      const lines = [
        'Booking request — FrenchKiss DJ',
        `Name: ${name}`,
        `Email: ${email}`,
        date ? `Date: ${date}` : null,
        venue ? `City / venue: ${venue}` : null,
        `Event type: ${type}`,
        budget ? `Budget: GHC ${budget}` : null,
        '',
        message
      ].filter((line) => line !== null);

      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener');

      if (btn) btn.classList.add('is-done');
      if (label) label.textContent = 'Open WhatsApp again ↗';
      setStatus(
        bookingStatus,
        `Thanks ${name.split(' ')[0]} — WhatsApp is open with your request. Hit send there and you'll have a reply within 24 hours.`,
        true
      );
    });
  }

  /* ── confetti, for the award ─────────────────────────── */
  const confetti = $('#confetti');

  if (confetti && confetti.getContext && !reduceMotion) {
    const ctx = confetti.getContext('2d');
    const COLORS = ['#FF3B26', '#F2EDE4', '#F0C981', '#C41E0E', '#FF7A66', '#E8C26B'];
    let bits = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    let last = 0;

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      confetti.width = Math.max(1, Math.round(width * dpr));
      confetti.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addBit = (x, y, vx, vy, big) => {
      const scale = big ? 1.7 : 1;
      bits.push({
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        w: (6 + Math.random() * 8) * scale,
        h: (10 + Math.random() * 12) * scale,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.34,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 190 + Math.random() * 160
      });
    };

    const tick = (now) => {
      const dt = Math.min((now - last) / 16.7 || 1, 2.5);
      last = now;
      ctx.clearRect(0, 0, width, height);

      bits = bits.filter((b) => b.life > 0 && b.y < height + 80);

      bits.forEach((b) => {
        b.vy += 0.18 * dt;
        b.vx *= 0.993;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;
        b.life -= dt;

        const flip = Math.abs(Math.cos(b.rot * 1.7));
        ctx.globalAlpha = Math.min(1, b.life / 34);
        ctx.fillStyle = b.color;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillRect(-b.w / 2, (-b.h * flip) / 2, b.w, Math.max(2, b.h * flip));
        ctx.restore();
      });

      ctx.globalAlpha = 1;

      if (bits.length) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const rain = (count) => {
      for (let i = 0; i < count; i++) {
        addBit(
          Math.random() * width,
          -30 - Math.random() * height * 0.7,
          (Math.random() - 0.5) * 2.4,
          1.4 + Math.random() * 2.6,
          Math.random() < 0.35
        );
      }
      start();
    };

    const cannons = () => {
      for (let i = 0; i < 40; i++) {
        addBit(-10, height, 6 + Math.random() * 8, -8 - Math.random() * 7, true);
        addBit(width + 10, height, -6 - Math.random() * 8, -8 - Math.random() * 7, true);
      }
      start();
    };

    let party = 0;

    /* one loud volley, then confetti keeps falling for about five seconds */
    const celebrate = () => {
      sizeCanvas();
      clearInterval(party);
      rain(110);
      cannons();

      let wave = 0;
      party = setInterval(() => {
        wave += 1;
        rain(26);
        if (wave % 3 === 0) cannons();
        if (wave >= 11) {
          clearInterval(party);
          party = 0;
        }
      }, 430);
    };

    sizeCanvas();
    window.addEventListener('resize', sizeCanvas, { passive: true });

    /* fire once the page is actually painted, not while it is still loading */
    const openTheParty = () => setTimeout(celebrate, 600);
    if (document.readyState === 'complete') openTheParty();
    else window.addEventListener('load', openTheParty, { once: true });

    $$('[data-confetti]').forEach((btn) => btn.addEventListener('click', celebrate));
  }

  /* ── booth sound (opt-in) ────────────────────────────── */
  const soundBtn = $('#sound-btn');
  const boothAudio = $('#booth-audio');

  if (soundBtn && boothAudio) {
    const soundLabel = $('.sb-text', soundBtn);
    boothAudio.volume = 0.55;

    const paint = (on) => {
      soundBtn.classList.toggle('is-on', on);
      soundBtn.setAttribute('aria-pressed', String(on));
      if (soundLabel) soundLabel.textContent = on ? 'Sound on' : 'Play booth sound';
    };

    soundBtn.addEventListener('click', async () => {
      if (boothAudio.paused) {
        try {
          await boothAudio.play();
          paint(true);
        } catch (_) {
          paint(false);
        }
      } else {
        boothAudio.pause();
        paint(false);
      }
    });

    boothAudio.addEventListener('play', () => paint(true));
    boothAudio.addEventListener('pause', () => paint(false));
    boothAudio.addEventListener('ended', () => paint(false));
  }

  /* newsletter — hands the address to WhatsApp, no server involved */
  const newsForm = $('#news-form');
  const newsStatus = $('#news-status');

  if (newsForm) {
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = $('input[name="email"]', newsForm);
      const email = String(emailInput ? emailInput.value : '').trim();
      const btn = $('button[type="submit"]', newsForm);
      const label = btn ? $('.btn-label', btn) : null;

      if (!EMAIL_RE.test(email)) {
        setStatus(newsStatus, 'Enter a valid email address.');
        focusField(newsForm, 'email');
        return;
      }

      const text = `Add me to the FrenchKiss DJ list — ${email}`;
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

      if (label) label.textContent = 'Send again ↗';
      setStatus(newsStatus, 'WhatsApp is open with your address — hit send and you\u2019re on the list.', true);
    });
  }
})();
