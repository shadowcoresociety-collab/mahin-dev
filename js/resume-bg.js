/* ── js/resume-bg.js ──
   Custom Live Vector Artwork Engine for resume.html
   Dark #0a0a0a base with #f5a623 amber, warm gold #ffd173, and subtle slate telemetry strokes.
   Multi-layer smooth live animation:
     * Bezier orbital/trajectory splines with traveling luminous pulses.
     * Custom vector Path2D domain icons drifting & rotating in parallax.
     * Right-edge sculptural amber vector ribbons & radar arcs (zero 1-10 number rail).
     * Scroll-linked velocity + cursor-reactive magnetic parallax + center vignette spotlight.
   Compositing: fixed, inset:0, pointer-events:none, z-index:0, DPR capped at 2,
   ResizeObserver, visibility pause, prefers-reduced-motion.
 */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = null;
  let paused = false;
  let width = 0, height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mouseX = 0, mouseY = 0;
  let scrollY = 0;
  let now = 0;

  const COLORS = {
    AMBER: 'rgba(245, 166, 35, 0.10)',
    AMBER_BRIGHT: 'rgba(245, 166, 35, 0.30)',
    AMBER_GOLD: 'rgba(255, 209, 115, 0.22)',
    SLATE: 'rgba(108, 117, 125, 0.08)',
    CHARCOAL: 'rgba(10, 10, 10, 0.45)',
  };

  const canvas = document.createElement('canvas');
  canvas.className = 'resume-bg-canvas';
  canvas.id = 'resume-bg-canvas';
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.zIndex = '0';
  canvas.style.pointerEvents = 'none';
  document.documentElement.insertBefore(canvas, document.documentElement.firstChild);

  const ctx = canvas.getContext('2d');

  // ── Path2D domain icons ──
  const icons = {};

  icons.editorialNib = new Path2D();
  icons.editorialNib.moveTo(0, -12);
  icons.editorialNib.bezierCurveTo(8, -12, 10, -4, 6, 0);
  icons.editorialNib.lineTo(-6, 0);
  icons.editorialNib.bezierCurveTo(-10, -4, -8, -12, 0, -12);

  icons.civicNode = new Path2D();
  icons.civicNode.arc(0, 0, 6, 0, Math.PI * 2);
  icons.civicNode.moveTo(0, -4);
  icons.civicNode.lineTo(0, 4);
  icons.civicNode.moveTo(-4, 0);
  icons.civicNode.lineTo(4, 0);

  icons.workflowPipe = new Path2D();
  icons.workflowPipe.moveTo(-8, -8);
  icons.workflowPipe.lineTo(8, -8);
  icons.workflowPipe.lineTo(8, 8);
  icons.workflowPipe.lineTo(-8, 8);
  icons.workflowPipe.closePath();
  icons.workflowPipe.moveTo(-6, -6);
  icons.workflowPipe.lineTo(6, -6);
  icons.workflowPipe.moveTo(-6, 0);
  icons.workflowPipe.lineTo(6, 0);
  icons.workflowPipe.moveTo(-6, 6);
  icons.workflowPipe.lineTo(6, 6);

  icons.shieldLock = new Path2D();
  icons.shieldLock.moveTo(0, -10);
  icons.shieldLock.bezierCurveTo(8, -10, 10, -4, 8, 2);
  icons.shieldLock.lineTo(5, 8);
  icons.shieldLock.lineTo(0, 10);
  icons.shieldLock.lineTo(-5, 8);
  icons.shieldLock.lineTo(-8, 2);
  icons.shieldLock.bezierCurveTo(-10, -4, -8, -10, 0, -10);
  icons.shieldLock.moveTo(-2, 2);
  icons.shieldLock.lineTo(-2, 8);
  icons.shieldLock.moveTo(2, 2);
  icons.shieldLock.lineTo(2, 8);

  icons.prismCompass = new Path2D();
  icons.prismCompass.moveTo(0, -10);
  icons.prismCompass.lineTo(7, 3);
  icons.prismCompass.lineTo(-7, 3);
  icons.prismCompass.closePath();
  icons.prismCompass.moveTo(0, -4);
  icons.prismCompass.lineTo(0, 4);
  icons.prismCompass.moveTo(-4, 0);
  icons.prismCompass.lineTo(4, 0);
  icons.prismCompass.moveTo(-2, -2);
  icons.prismCompass.lineTo(-2, 2);
  icons.prismCompass.moveTo(2, -2);
  icons.prismCompass.lineTo(2, 2);

  // ── Vector ribbon shapes ──
  const ribbonPaths = [];

  function initRibbons() {
    ribbonPaths.length = 0;
    const rm = width - 60;
    const rTop = height * 0.18;
    const rBot = height * 0.88;

    for (let i = 0; i < 4; i++) {
      const path = new Path2D();
      const y1 = rTop + i * 120;
      const y2 = y1 + 40;
      path.moveTo(rm - 24, y1);
      path.bezierCurveTo(rm - 8, y1 + 10, rm - 8, y2 - 10, rm - 24, y2);
      path.lineTo(rm - 24, y2 + 6);
      path.bezierCurveTo(rm - 8, y2 + 16, rm - 8, y1 - 16, rm - 24, y1 - 6);
      path.closePath();
      ribbonPaths.push({ path, y1, y2, phase: Math.random() * Math.PI * 2 });
    }
  }

  // ── Bezier trajectory splines ──
  const splines = [];

  function initSplines() {
    splines.length = 0;
    const rows = 3;
    const cols = 4;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * width / cols;
        const cy = (r + 0.5) * height / rows;
        const jx = (Math.random() - 0.5) * 60;
        const jy = (Math.random() - 0.5) * 40;

        const startX = cx + jx;
        const startY = cy + jy;
        const endX = cx + (Math.random() - 0.5) * 80;
        const endY = cy + (Math.random() - 0.5) * 80;
        const cp1X = startX + (Math.random() - 0.5) * 100;
        const cp1Y = startY + (Math.random() - 0.5) * 100;
        const cp2X = endX + (Math.random() - 0.5) * 100;
        const cp2Y = endY + (Math.random() - 0.5) * 100;

        splines.push({
          sx: startX, sy: startY,
          ex: endX, ey: endY,
          cp1x: cp1X, cp1y: cp1Y,
          cp2x: cp2X, cp2y: cp2Y,
          pulseOffset: Math.random() * Math.PI * 2,
          pulseSpeed: 0.002 + Math.random() * 0.003,
          thickness: 0.8 + Math.random() * 1.2,
          opacityBase: 0.05 + Math.random() * 0.08,
        });
      }
    }
  }

  // ── Domain icon instances ──
  const iconInstances = [];
  const ICON_TYPES = Object.keys(icons);

  function initIcons() {
    iconInstances.length = 0;
    const cols = 5;
    const rows = 2;

    for (let i = 0; i < 10; i++) {
      const type = ICON_TYPES[i % ICON_TYPES.length];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = (col + 0.5) * width / cols;
      const cy = height * 0.25 + row * height * 0.3;

      iconInstances.push({
        type,
        x: cx,
        y: cy,
        baseX: cx,
        baseY: cy,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.0008,
        driftX: (Math.random() - 0.5) * 0.15,
        driftY: (Math.random() - 0.5) * 0.12,
        scale: 0.8 + Math.random() * 0.6,
        opacity: 0.06 + Math.random() * 0.12,
        bobPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  // ── Radar arcs ──
  const radarArcs = [];

  function initRadar() {
    radarArcs.length = 0;
    const rm = width - 60;
    const centerY = height * 0.55;

    for (let i = 0; i < 3; i++) {
      radarArcs.push({
        cx: rm - 24,
        cy: centerY,
        radius: 20 + i * 45,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (0.0004 + Math.random() * 0.0008) * (i % 2 === 0 ? 1 : -1),
        opacity: 0.04 + Math.random() * 0.06,
      });
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initRibbons();
    initSplines();
    initIcons();
    initRadar();
  }

  function update() {
    if (paused || prefersReduced) return;

    now = Date.now() * 0.001;

    // Update spline pulses
    splines.forEach((s) => {
      s.pulseOffset += s.pulseSpeed;
      if (s.pulseOffset > Math.PI * 2) s.pulseOffset -= Math.PI * 2;
    });

    // Update icon positions (parallax drift)
    iconInstances.forEach((ic) => {
      ic.x += ic.driftX;
      ic.y += ic.driftY;
      ic.angle += ic.rotSpeed;

      // Bounce off edges
      if (ic.x < 0 || ic.x > width) ic.driftX *= -1;
      if (ic.y < 0 || ic.y > height) ic.driftY *= -1;

      // Cursor magnetic pull
      const dx = mouseX - ic.x;
      const dy = mouseY - ic.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120 && dist > 0) {
        const pull = (120 - dist) / 120 * 0.4;
        ic.x += (dx / dist) * pull;
        ic.y += (dy / dist) * pull;
      }
    });

    // Radar rotation
    radarArcs.forEach((a) => {
      a.rotation += a.rotSpeed;
    });

    // Scroll-linked velocity
    const scrollFactor = 1 + Math.abs(scrollY) * 0.0001;
    splines.forEach((s) => {
      s.pulseSpeed = (0.002 + Math.random() * 0.003) * scrollFactor;
    });
  }

  function drawSplines() {
    splines.forEach((s) => {
      const t = (Math.sin(s.pulseOffset) + 1) / 2;
      const opacity = s.opacityBase + t * 0.15;
      const thickness = s.thickness + t * 1.5;

      ctx.beginPath();
      ctx.moveTo(s.sx, s.sy);
      ctx.bezierCurveTo(s.cp1x, s.cp1y, s.cp2x, s.cp2y, s.ex, s.ey);
      ctx.strokeStyle = `rgba(245, 166, 35, ${opacity})`;
      ctx.lineWidth = thickness;
      ctx.stroke();

      // Traveling luminous pulse
      const pulseT = Math.sin(now * 3 + s.pulseOffset);
      const pulseX = s.sx + (s.ex - s.sx) * ((pulseT + 1) / 2);
      const pulseY = s.sy + (s.ey - s.sy) * ((pulseT + 1) / 2) + Math.sin(s.pulseOffset * 2) * 8;

      if (pulseX >= 0 && pulseX <= width && pulseY >= 0 && pulseY <= height) {
        ctx.beginPath();
        ctx.arc(pulseX, pulseY, 2.5 + t * 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 209, 115, 0.8)';
        ctx.fill();
      }
    });
  }

  function drawIcons() {
    iconInstances.forEach((ic) => {
      ctx.save();
      ctx.translate(ic.x, ic.y);
      ctx.rotate(ic.angle);
      ctx.scale(ic.scale, ic.scale);

      const path = icons[ic.type];
      if (path) {
        ctx.strokeStyle = `rgba(245, 166, 35, ${ic.opacity})`;
        ctx.lineWidth = 1.2;
        ctx.stroke(path);

        // Fill small core dot
        ctx.fillStyle = `rgba(255, 209, 115, ${ic.opacity * 1.5})`;
        ctx.beginPath();
        ctx.arc(0, 0, 1.2 * ic.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  function drawRibbons() {
    const rm = width - 60;
    const centerY = height * 0.55;

    ribbonPaths.forEach((rp, i) => {
      const t = Math.sin(now * 0.8 + rp.phase);
      const lift = t * 8;

      ctx.save();
      ctx.translate(0, lift);

      ctx.fillStyle = COLORS.AMBER_GOLD;
      ctx.fill(rp.path);

      // Inner highlight
      ctx.beginPath();
      ctx.moveTo(rp.path);
      ctx.strokeStyle = 'rgba(255, 209, 115, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke(rp.path);

      ctx.restore();
    });
  }

  function drawRadar() {
    radarArcs.forEach((a) => {
      ctx.save();
      ctx.translate(a.cx, a.cy);
      ctx.rotate(a.rotation);

      ctx.beginPath();
      ctx.arc(0, 0, a.radius, 0, Math.PI * 1.5);
      ctx.strokeStyle = `rgba(245, 166, 35, ${a.opacity})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Radar sweep line
      const sweepAngle = (Math.sin(now * 2 + a.rotation) + 1) / 2 * Math.PI * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAngle) * a.radius, Math.sin(sweepAngle) * a.radius);
      ctx.strokeStyle = 'rgba(255, 209, 115, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    });
  }

  function drawGrid() {
    const gx = width * 0.06;
    const gy = height * 0.06;

    ctx.beginPath();
    for (let x = gx; x < width; x += gx * 1.5) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = gy; y < height; y += gy * 1.5) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.strokeStyle = COLORS.SLATE;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  function drawVignette() {
    const cx = width / 2;
    const cy = height / 2;
    const maxRad = Math.sqrt(width * width + height * height);
    const vignette = ctx.createRadialGradient(cx, cy, maxRad * 0.25, cx, cy, maxRad);
    vignette.addColorStop(0, 'rgba(10, 10, 10, 0.55)');
    vignette.addColorStop(1, 'rgba(10, 10, 10, 0.02)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function draw() {
    if (!ctx || !width) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawVignette();
    drawGrid();
    drawSplines();
    drawIcons();
    drawRibbons();
    drawRadar();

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

  function init() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    resize();
    if (!paused && !prefersReduced) loop();
  }

  if (document.readyState === 'loading') {
    window.addEventListener('load', init);
  } else {
    init();
  }

  window.ResumeBG = {
    pause: () => { paused = true; },
    resume: () => { paused = false; if (!prefersReduced) loop(); },
  };
})();
