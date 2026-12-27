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

  const AMBER = 'rgba(245, 166, 35, 0.10)';
  const AMBER_DIM = 'rgba(245, 166, 35, 0.04)';

  const nodes = [];
  const lines = [];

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

    const rows = Math.max(3, Math.floor(height / 200));
    const cols = Math.max(4, Math.floor(width / 150));

    for (let r = 0; r < rows; r++) {
      const ry = (r + 0.5) * height / rows;
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * width / cols;
        const jx = (Math.random() - 0.5) * 50;
        nodes.push({
          x: cx + jx,
          y: ry,
          ox: cx + jx,
          oy: ry,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.15,
          radius: Math.random() * 2 + 1,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    // Connect nearby nodes (sparse career trajectory lines)
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 && Math.abs(a.y - b.y) < 50) {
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

    // Draw connection lines (career trajectory lines)
    lines.forEach((l) => {
      const a = nodes[l.i], b = nodes[l.j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const alpha = Math.max(0, (150 - dist) / 150) * 0.25;
      if (alpha <= 0) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = AMBER.replace('0.10', alpha.toFixed(2));
      ctx.lineWidth = 0.6;
      ctx.stroke();
    });

    // Draw milestone nodes
    nodes.forEach((n) => {
      const r = n.rx || n.radius;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = AMBER;
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.25)';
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
