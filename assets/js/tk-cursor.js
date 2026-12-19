/*
 * THRIFTKULTURE golden boot cursor. One file, no libraries.
 *
 *  - A small gold football boot follows the mouse, turns to face the way it moves
 *    and tips its toe up or down with the motion.
 *  - Fast moves leave a short trail of gold sparks.
 *  - Over links, buttons and products, the boot grows and glows.
 *  - Clicking kicks: the toe swings up and gold bursts out.
 *  - Leave the mouse still and the boot does little practice kicks.
 *
 * Phones and tablets keep their normal touch behaviour (the script does nothing there).
 * Visitors who turn off animations in their system settings get a calm version.
 * In text boxes the normal typing cursor comes back, so forms stay easy to use.
 */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // .card / .swatch / .size-btn / .thumb / .chip / .cat are this site's product cards and pickers
  const CLICKABLE = 'a, button, [role="button"], label, select, summary, input[type="submit"], input[type="button"], .product-card, .card, .swatch, .size-btn, .thumb, .chip, .cat, [data-cursor="kick"]';
  const TYPING = 'input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';
  const GOLD = ['#FFF3C4', '#F2C94C', '#D4A437', '#B8862B'];
  const MAX_TILT = 22;      // degrees the toe tips up or down while moving
  const IDLE_MS = 2500;     // rest time before the practice kicks start

  const boot = `
    <svg viewBox="0 0 40 27">
      <defs>
        <linearGradient id="tk-boot-gold" x1="0" y1="0" x2=".6" y2="1">
          <stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E0B24A"/><stop offset="1" stop-color="#8A5A12"/>
        </linearGradient>
      </defs>
      <g stroke="#0b0905" stroke-linejoin="round">
        <path d="M7 22.5l.6 3h2.8l.6-3M12.5 22.5l.6 3h2.8l.6-3M23.5 22.5l.6 3h2.8l.6-3M29.5 22.5l.6 3h2.8l.6-3" fill="url(#tk-boot-gold)" stroke-width="1"/>
        <path d="M3 20.5h33.5c1.2 0 1.6 2.5 0 2.5H4.2c-1.4 0-1.8-2.5-1.2-2.5z" fill="#0b0905" stroke-width="1"/>
        <path d="M4 6.5C6 5 9 5 11.5 8L18 10.2C24 11 30 13 34.5 16.2 38.5 18.5 38.3 21 35.5 21H4.5C2.6 21 2 18 2.6 14.5 3 11 3 8 4 6.5z" fill="url(#tk-boot-gold)" stroke-width="1.3"/>
        <path d="M13.6 10.4l1.2-2.2M16.6 11.3l1.2-2.2M19.6 12l1.2-2.1M22.6 12.6l1.2-2" fill="none" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M5 17.5C12 18.5 22 16 30 17.5" fill="none" stroke-width="1" stroke-linecap="round"/>
      </g>
      <path d="M5 9.5C5.5 8 7.5 7.4 9.5 8.8" fill="none" stroke="#FFF8DC" stroke-width=".9" stroke-linecap="round" opacity=".8"/>
    </svg>`;


  const css = `
    html.tk-on, html.tk-on * { cursor: none !important; }
    html.tk-on :is(${TYPING}) { cursor: text !important; }

    .tk-cursor, .tk-sparks { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 2147483647; }
    .tk-sparks { width: 100vw; height: 100vh; z-index: 2147483646; }
    .tk-cursor { --face: 1; opacity: 0; transition: opacity .2s; }
    .tk-cursor.is-shown { opacity: 1; }
    .tk-cursor.is-typing { opacity: 0; }

    /* each layer does one job: boot = practice kicks,
       body = hover size and click kick, svg = facing and tilt (set from JS) */
    .tk-boot { position: absolute; left: 0; top: 0; }
    .tk-boot { width: 34px; height: 23px; margin: -11.5px 0 0 -17px; }
    .tk-body { transition: transform .2s cubic-bezier(.2, 1.5, .4, 1), filter .25s;
               filter: drop-shadow(0 2px 3px rgba(0, 0, 0, .55)); }
    .tk-body svg { display: block; width: 100%; }

    .is-hover .tk-body { transform: scale(1.2); filter: drop-shadow(0 0 6px rgba(242, 201, 76, .9)); }
    .is-kick .tk-body { transform: rotate(calc(-35deg * var(--face))) scale(1.1); transition-duration: .07s; }
    .is-idle:not(.is-hover) .tk-boot { animation: tk-practice 1.1s infinite; }

    @keyframes tk-practice {           /* wind up, kick, settle */
      0%, 100% { transform: rotate(0); }
      30%      { transform: rotate(calc(12deg * var(--face))); animation-timing-function: cubic-bezier(.5, 0, .2, 1.6); }
      45%      { transform: rotate(calc(-30deg * var(--face))) translateY(-3px); }
      70%      { transform: rotate(0); }
    }`;

  // ---- build the elements ----
  const style = document.createElement('style');
  style.textContent = css;
  const cursor = document.createElement('div');
  cursor.className = 'tk-cursor';
  cursor.innerHTML = `<div class="tk-boot"><div class="tk-body">${boot}</div></div>`;
  const canvas = document.createElement('canvas');
  canvas.className = 'tk-sparks';
  document.head.append(style);
  document.body.append(canvas, cursor);
  document.documentElement.classList.add('tk-on');

  const bootSvg = cursor.querySelector('.tk-body svg');
  const ctx = canvas.getContext('2d');

  // ---- state ----
  let x = -100, y = -100, face = 1, tilt = 0;
  let sparks = [], waves = [];
  let running = false, last = 0, idleTimer;

  function fitCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addSparks(count, speed, life) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      sparks.push({ x, y, vx: Math.cos(angle) * s, vy: Math.sin(angle) * s,
                    age: 0, life, size: 1 + Math.random() * 2, color: GOLD[i % GOLD.length] });
    }
  }

  // Only animate while something is moving, so an idle page costs nothing.
  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  function frame(now) {
    const step = Math.min(now - last, 50) / 16.7;   // 1 = one frame at 60fps
    last = now;

    tilt *= Math.pow(0.85, step);                     // toe eases back to level
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    bootSvg.style.transform = `scaleX(${face}) rotate(${tilt}deg)`;

    ctx.clearRect(0, 0, innerWidth, innerHeight);
    sparks = sparks.filter(p => (p.age += step * 16.7) < p.life);
    for (const p of sparks) {
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy += 0.12 * step;   // a little gravity so sparks fall
      ctx.globalAlpha = 1 - p.age / p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    waves = waves.filter(w => (w.age += step * 16.7) < w.life);
    for (const w of waves) {
      const t = w.age / w.life;
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = GOLD[1];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, 14 + t * 36, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (sparks.length || waves.length || Math.abs(tilt) > 0.5) requestAnimationFrame(frame);
    else running = false;
  }

  // ---- events ----
  addEventListener('pointermove', e => {
    const dx = e.clientX - x, dy = e.clientY - y;
    x = e.clientX;
    y = e.clientY;
    cursor.classList.add('is-shown');

    if (!calm && Math.hypot(dx, dy) < 200) {
      if (Math.abs(dx) > 2) {
        face = dx < 0 ? -1 : 1;                       // turn to face the way we're going
        cursor.style.setProperty('--face', face);
      }
      tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt + dy * 0.6));
      if (Math.hypot(dx, dy) > 14) addSparks(1, 0.6, 450);

      cursor.classList.remove('is-idle');
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => cursor.classList.add('is-idle'), IDLE_MS);
    }
    wake();
  }, { passive: true });

  addEventListener('pointerover', e => {
    cursor.classList.toggle('is-hover', !!e.target.closest(CLICKABLE));
    cursor.classList.toggle('is-typing', !!e.target.closest(TYPING));
  });

  addEventListener('pointerdown', () => {
    cursor.classList.add('is-kick');
    waves.push({ x, y, age: 0, life: 500 });
    if (!calm) addSparks(18, 4, 650);
    wake();
  });
  addEventListener('pointerup', () => cursor.classList.remove('is-kick'));

  // hide the boot when the mouse leaves the window
  addEventListener('mouseout', e => { if (!e.relatedTarget) cursor.classList.remove('is-shown'); });
  addEventListener('resize', fitCanvas);
  fitCanvas();
})();
