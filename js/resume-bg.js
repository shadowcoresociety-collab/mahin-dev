/* ── js/resume-bg.js ──
   Career Telemetry background canvas for resume.html
   Subtle, low-opacity, domain-relatable motion:
   faint horizontal/angled career timeline ticks,
   sparse connected milestone nodes,
   bracket/grid micro-markers,
   gentle scroll-linked drift.
   Colors: amber (#f5a623) + muted charcoal.
   pointer-events: none, z-index: 0.
   Respects devicePixelRatio, ResizeObserver,
   visibilitychange, and prefers-reduced-motion.
 */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let animating = !prefersReduced;
  let rafId = null;
  let paused = false;

  const canvas = document.createElement('canvas');
  canvas.className = 'resume-bg-canvas';
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.zIndex = '0';
  canvas.style.pointerEvents = 'none';
  document.documentElement.insertBefore(canvas, document.documentElement.firstChild);

  const ctx = canvas.getContext('2d');
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0, height = 0;

  const AMBER = 'rgba(245, 166, 35, 0.10)';
  const AMBER_DIM = 'rgba(245, 166, 35, 0.04)';
  const CHARCOAL = 'rgba(10, 10, 10, 0.06)';

  const nodes = [];
  const lines = [];

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function resize() {
    width = document.documentElement.clientWidth;
    height = document.documentElement.clientHeight;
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

    const rows = Math.max(2, Math.floor(height / 200));
    const cols = Math.max(3, Math.floor(width / 140));

    for (let r = 0; r < rows; r++) {
      const ry = (r + 0.5) * height / rows;
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * width / cols;
        const jx = (Math.random() - 0.5) * 40;
        nodes.push({
          x: cx + jx,
          y: ry,
          ox: cx + jx,
          oy: ry,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.2,
          radius: Math.random() * 2 + 1,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130 && Math.abs(a.y - b.y) < 60) {
          lines.push({ i, j, dist });
        }
      }
    }
  }

  function update() {
    if (paused || prefersReduced) return;

    state.nodes.forEach((n) => {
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

    lines.forEach((l) => {
      const a = nodes[l.i], b = nodes[l.j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const alpha = Math.max(0, (160 - dist) / 160) * 0.25;
      if (alpha <= 0) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = AMBER.replace('0.10', alpha.toFixed(2));
      ctx.lineWidth = 0.6;
      ctx.stroke();
    });

    nodes.forEach((n) => {
      const r = n.rx || n.radius;
      ctx.beginPath();
      ctx.moveTo(n.x - r - 4, n.y);
      ctx.lineTo(n.x - r - 1, n.y);
      ctx.moveTo(n.x + r + 1, n.y);
      ctx.lineTo(n.x + r + 4, n.y);
      ctx.moveTo(n.x, n.y - r - 4);
      ctx.lineTo(n.x, n.y - r - 1);
      ctx.moveTo(n.x, n.y + r + 1);
      ctx.lineTo(n.x, n.y + r + 4);
      ctx.strokeStyle = AMBER_DIM;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = AMBER;
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    if (paused || prefersReduced) return;
    rafId = requestAnimationFrame(loop);
  }

  function loop() {
    update();
    draw();
  }

  window.addEventListener('mousemove', () => {});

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
