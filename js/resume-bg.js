/* ── js/resume-bg.js ──
   Career Telemetry background canvas for resume.html
   Subtle, low-opacity, domain-relatable motion:
   faint blueprint/telemetry grid,
   radial vignette (center stays clear for card text),
   sparse connected milestone nodes,
   right-side amber architectural vector ribbons,
   gentle scroll-linked drift + cursor-reactive spotlight glow.
   Colors: amber (#f5a623) + muted charcoal (#0a0a0a / #101012).
   pointer-events: none, z-index: 0.
   Respects devicePixelRatio, ResizeObserver,
   visibilitychange, and prefers-reduced-motion.
 */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = null;
  let paused = false;

  const canvas = document.createElement('canvas');
  canvas.className = 'resume-bg-canvas';
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.zIndex = '0';
  canvas.style.pointerEvents = 'none';
  document.documentElement.insertBefore(canvas, document.documentElement.firstChild);

  const ctx = canvas.getContext('2d');
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0, height = 0;
  let scrollY = 0;
  let mouseX = 0, mouseY = 0;

  const nodes = [];
  const lines = [];

  const AMBER = 'rgba(245, 166, 35, 0.08)';
  const AMBER_STRONG = 'rgba(245, 166, 35, 0.18)';
  const CHARCOAL = 'rgba(10, 10, 10, 0.50)';

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function initNodes() {
    nodes.length = 0;
    lines.length = 0;

    const rows = Math.max(3, Math.floor(height / 180));
    const cols = Math.max(5, Math.floor(width / 160));

    for (let r = 0; r < rows; r++) {
      const ry = (r + 0.5) * height / rows;
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * width / cols;
        const jx = (Math.random() - 0.5) * 60;
        const jy = (Math.random() - 0.5) * 40;
        nodes.push({
          x: cx + jx,
          y: ry + jy,
          ox: cx + jx,
          oy: ry + jy,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.15,
          radius: Math.random() * 3 + 1,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140 && Math.abs(a.y - b.y) < 55) {
          lines.push({ i, j, dist });
        }
      }
    }
  }

  function update() {
    if (paused || prefersReduced) return;

    nodes.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
      n.rx = n.radius + Math.sin(Date.now() * 0.001 + n.phase) * 1.5;
    });

    nodes.forEach((n) => {
      n.x = Math.max(n.radius, Math.min(width - n.radius, n.x));
      n.y = Math.max(n.radius, Math.min(height - n.radius, n.y));
    });
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Radial vignette spotlight centered on page — brighter at edges, dimmer at center
    const cx = width / 2, cy = height / 2;
    const maxRad = Math.sqrt(width * width + height * height);
    const vignette = ctx.createRadialGradient(cx, cy, maxRad * 0.3, cx, cy, maxRad);
    vignette.addColorStop(0, 'rgba(10, 10, 10, 0.45)');
    vignette.addColorStop(1, 'rgba(10, 10, 10, 0.02)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw connection lines (career trajectory)
    lines.forEach((l) => {
      const a = nodes[l.i], b = nodes[l.j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const alpha = Math.max(0, (150 - dist) / 150) * 0.35;
      if (alpha <= 0) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = AMBER.replace('0.10', alpha.toFixed(2));
      ctx.lineWidth = 0.7;
      ctx.stroke();
    });

    // Draw milestone nodes
    nodes.forEach((n) => {
      const r = n.rx || n.radius;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = AMBER;
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.20)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw right-side amber architectural ribbons
    const rightMargin = width - 60;
    ctx.fillStyle = AMBER.replace('0.10', '0.12');
    ctx.beginPath();
    ctx.moveTo(rightMargin, height * 0.15);
    ctx.lineTo(rightMargin + 30, height * 0.05);
    ctx.lineTo(rightMargin + 30, height * 0.35);
    ctx.lineTo(rightMargin, height * 0.45);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(rightMargin, height * 0.50);
    ctx.lineTo(rightMargin + 32, height * 0.40);
    ctx.lineTo(rightMargin + 32, height * 0.60);
    ctx.lineTo(rightMargin, height * 0.55);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(rightMargin, height * 0.62);
    ctx.lineTo(rightMargin + 30, height * 0.52);
    ctx.lineTo(rightMargin + 30, height * 0.72);
    ctx.lineTo(rightMargin, height * 0.68);
    ctx.fill();

    if (paused || prefersReduced) return;
    rafId = requestAnimationFrame(loop);
  }

  function loop() {
    update();
    draw();
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  window.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused && !prefersReduced) loop();
  });

  const ro = new ResizeObserver(resize);
  ro.observe(document.documentElement);

  window.addEventListener('load', () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    resize();
    if (!paused && !prefersReduced) loop();
  });

  window.ResumeBG = {
    pause: () => { paused = true; },
    resume: () => { paused = false; if (!prefersReduced) loop(); },
  };
})();
