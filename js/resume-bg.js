/* ── js/resume-bg.js ──
   Career Telemetry & Node Graph background canvas for resume.html
   Lightweight, pointer-events: none, z-index: 0.
   Respects devicePixelRatio, ResizeObserver, visibilitychange, and prefers-reduced-motion.
 */
(function () {
  'use strict';

  // ── Reduced motion check ──
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let animating = !prefersReduced;

  // ── DOM setup ──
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
  let rafId = null;
  let paused = false;

  // ── State ──
  const state = {
    nodes: [],
    lines: [],
    mouseX: -1000,
    mouseY: -1000,
    time: 0,
  };

  // ── Helpers ──
  function rand(min, max) { return Math.random() * (max - min) + min; }

  function resize() {
    const rect = document.documentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function initNodes() {
    state.nodes = [];
    const cols = Math.floor(width / 120) || 1;
    const rows = Math.floor(height / 120) || 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        state.nodes.push({
          x: (c + 0.5) * width / cols,
          y: (r + 0.5) * height / rows,
          ox: (c + 0.5) * width / cols,
          oy: (r + 0.5) * height / rows,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          radius: rand(2, 5),
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
    // Build line pairs between nearby nodes
    state.lines = [];
    for (let i = 0; i < state.nodes.length; i++) {
      for (let j = i + 1; j < state.nodes.length; j++) {
        const a = state.nodes[i], b = state.nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
          state.lines.push({ i, j, dist });
        }
      }
    }
  }

  function update() {
    if (paused || prefersReduced) return;
    state.time += 0.01;

    const mx = state.mouseX, my = state.mouseY;

    state.nodes.forEach((n) => {
      // Drift
      n.x += n.vx;
      n.y += n.vy;
      // Bounds
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
      // Mouse repel
      const dx = n.x - mx, dy = n.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        const force = (150 - dist) / 150;
        n.x += dx / dist * force * 1.5;
        n.y += dy / dist * force * 1.5;
      }
      // Subtle pulse
      n.rx = n.radius + Math.sin(state.time + n.phase) * 1.5;
    });

    // Clamp nodes to bounds
    state.nodes.forEach((n) => {
      n.x = Math.max(n.radius, Math.min(width - n.radius, n.x));
      n.y = Math.max(n.radius, Math.min(height - n.radius, n.y));
    });
  }

  function draw() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw lines first (behind nodes)
    state.lines.forEach((l) => {
      const a = state.nodes[l.i], b = state.nodes[l.j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const alpha = Math.max(0, (180 - dist) / 180) * 0.15;
      if (alpha <= 0) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(245, 166, 35, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw nodes
    state.nodes.forEach((n) => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.rx || n.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 166, 35, 0.55)';
      ctx.fill();
      // Subtle outer glow
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Crosshair/bracket glyph
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(n.x - n.rx - 4, n.y);
      ctx.lineTo(n.x - n.rx - 1, n.y);
      ctx.moveTo(n.x + n.rx + 1, n.y);
      ctx.lineTo(n.x + n.rx + 4, n.y);
      ctx.moveTo(n.x, n.y - n.rx - 4);
      ctx.lineTo(n.x, n.y - n.rx - 1);
      ctx.moveTo(n.x, n.y + n.rx + 1);
      ctx.lineTo(n.x, n.y + n.rx + 4);
      ctx.stroke();
    });

    if (paused || prefersReduced) return;
    rafId = requestAnimationFrame(loop);
  }

  function loop(now) {
    update();
    draw();
  }

  // ── Mouse tracking ──
  window.addEventListener('mousemove', (e) => {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
  });

  // ── Visibility / resize ──
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused && !prefersReduced) loop();
  });

  const ro = new ResizeObserver(resize);
  ro.observe(document.documentElement);

  // ── Init ──
  window.addEventListener('load', () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    resize();
    if (!paused && !prefersReduced) loop();
  });

  // ── Expose ──
  window.ResumeBG = {
    pause: () => { paused = true; },
    resume: () => { paused = false; if (!prefersReduced) loop(); },
  };
})();
