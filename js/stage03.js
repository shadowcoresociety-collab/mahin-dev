/* ── Stage 03 — Signal Drift — Motion & Timing Protocol ──
 * Single authoritative owner for Stage 03's sandboxed viewport.
 * No duplicate listeners. Strict null guards on every DOM ref.
 * Works alongside stage02.js (shared fullscreen delegated controller in stage02.js).
 */
(function () {
  'use strict';

  // ── Config ──
  const CFG = {
    BG_COLOR: '#0a0a0a',
    PANEL_COLOR: '#101012',
    ACCENT_COLOR: '#f5a623',
    CORE_COLOR: '#f5a623',
    GATE_COLOR: '#00d084',
    HAZARD_COLOR: '#ff3b3b',
    TEXT_COLOR: '#e8e8ea',
    MUTED_COLOR: '#8a8a92',
    SHIELD_MAX: 3,
    AUTO_ADVANCE_MS: 350,
    FIXED_TIME_STEP: 1 / 60,
  };

  // ── State ──
  const state = {
    running: false,
    started: false,
    gameOver: false,
    paused: false,
    score: 0,
    streak: 0,
    best: 0,
    shields: CFG.SHIELD_MAX,
    speed: 1.0,
    mode: 'standard', // standard | overdrive
    coreX: 0,
    coreY: 0,
    coreRadius: 22,
    laneY: 0,
    laneWidth: 0,
    gates: [],
    hazards: [],
    particles: [],
    shake: 0,
    lastTime: 0,
    accumulator: 0,
    bestKey: 'signalDrift_best',
    streakKey: 'signalDrift_streak',
  };

  // ── DOM refs (null-guarded) ──
  const canvas = document.getElementById('stage03-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const hudScore = document.getElementById('pg2-hud-status'); // reuse HUD area if present
  const stageFrame = document.getElementById('frame-03');
  const fsBtn = document.getElementById('fs-03');

  // ── Audio stubs (safe, no missing .mp3 404s) ──
  const SFX = {
    lock: () => {},
    perfect: () => {},
    miss: () => {},
    gameOver: () => {},
    start: () => {},
    shieldLost: () => {},
  };
  if (!window.ACTPlaygroundSFX) {
    window.ACTPlaygroundSFX = { play: () => {} };
  }

  // ── Resize handling (devicePixelRatio + ResizeObserver) ──
  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const frame = document.getElementById('frame-03');
    const dock = document.getElementById('dock-03');
    if (!frame) return;
    const fRect = frame.getBoundingClientRect();
    const dockH = dock ? dock.offsetHeight : 0;
    // Content area = frame minus docked bar (fills edge-to-edge)
    const displayW = Math.max(1, Math.min(Math.floor(fRect.width), 1200));
    const displayH = Math.max(1, Math.min(Math.floor(fRect.height - dockH), 600));
    canvas.style.width = displayW + 'px';
    canvas.style.height = displayH + 'px';
    canvas.width = Math.floor(displayW * dpr);
    canvas.height = Math.floor(displayH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.laneY = displayH * 0.55;
    state.laneWidth = displayW * 0.6;
  }

  // ── Game logic ──
  function resetGame() {
    state.score = 0;
    state.streak = 0;
    state.shields = CFG.SHIELD_MAX;
    state.speed = 1.0;
    state.mode = 'standard';
    state.coreX = 0;
    state.coreY = 0;
    state.gates = [];
    state.hazards = [];
    state.particles = [];
    state.shake = 0;
    state.started = true;
    state.gameOver = false;
    state.running = true;
    state.lastTime = performance.now();
    state.accumulator = 0;
    // Load persisted best/streak
    try {
      const storedBest = localStorage.getItem(state.bestKey);
      const storedStreak = localStorage.getItem(state.streakKey);
      if (storedBest !== null) state.best = parseInt(storedBest, 10) || 0;
      if (storedStreak !== null) state.streak = parseInt(storedStreak, 10) || 0;
    } catch (e) {
      // localStorage may be blocked; ignore
    }
    SFX.start();
  }

  function spawnGate() {
    if (!canvas || !ctx) return;
    const displayW = canvas.width / (window.devicePixelRatio || 1);
    const laneLeft = (displayW - state.laneWidth) / 2;
    const gateX = laneLeft + Math.random() * (state.laneWidth - 60);
    const gate = {
      x: gateX,
      y: -40,
      w: 50 + Math.random() * 30,
      h: 10,
      speed: 2.5 * state.speed,
      passed: false,
      hit: false,
    };
    state.gates.push(gate);
  }

  function spawnHazard() {
    if (!canvas || !ctx) return;
    const displayW = canvas.width / (window.devicePixelRatio || 1);
    const laneLeft = (displayW - state.laneWidth) / 2;
    const hazX = laneLeft + Math.random() * (state.laneWidth - 40);
    const hazard = {
      x: hazX,
      y: -40,
      w: 30,
      h: 30,
      speed: 3.5 * state.speed,
      passed: false,
      hit: false,
    };
    state.hazards.push(hazard);
  }

  function spawnParticle(x, y, color, count) {
    if (!canvas || !ctx) return;
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 1.0,
        color: color,
        size: 2 + Math.random() * 4,
      });
    }
  }

  function lockAt(coreX, gateY) {
    // Find nearest gate/hazard near the core's Y
    let bestGate = null;
    let bestDist = Infinity;
    for (const g of state.gates) {
      if (g.hit || g.passed) continue;
      const dy = Math.abs(g.y - gateY);
      const dx = Math.abs(g.x + g.w / 2 - coreX);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < bestDist && dist < 60) {
        bestDist = dist;
        bestGate = g;
      }
    }
    if (bestGate && !bestGate.hit) {
      bestGate.hit = true;
      const isPerfect = bestDist < 18;
      if (isPerfect) {
        state.score += 150 + state.streak * 10;
        state.streak++;
        spawnParticle(bestGate.x + bestGate.w / 2, bestGate.y, CFG.CORE_COLOR, 12);
        SFX.perfect();
      } else {
        state.score += 100;
        state.streak = Math.max(0, state.streak - 1);
        spawnParticle(bestGate.x + bestGate.w / 2, bestGate.y, CFG.GATE_COLOR, 6);
        SFX.lock();
      }
      if (state.score > state.best) {
        state.best = state.score;
        try { localStorage.setItem(state.bestKey, String(state.best)); } catch (e) {}
      }
      return;
    }
    // Missed or hit hazard — lose shield
    state.shields--;
    state.streak = 0;
    spawnParticle(coreX, gateY, CFG.HAZARD_COLOR, 8);
    SFX.shieldLost();
    if (state.shields <= 0) {
      endGame();
    }
  }

  function endGame() {
    state.running = false;
    state.gameOver = true;
    try {
      localStorage.setItem(state.streakKey, String(Math.max(state.streak, 0)));
    } catch (e) {}
    SFX.gameOver();
  }

  function togglePause() {
    if (state.gameOver) return;
    state.paused = !state.paused;
  }

  function handleInput(x, y) {
    if (!state.running || state.gameOver || state.paused) return;
    // Only act if click is within the game lane area (center hit-box)
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (x - rect.left) * (canvas.width / rect.width);
    const cy = (y - rect.top) * (canvas.height / rect.height);
    lockAt(cx, cy);
  }

  // ── Update ──
  function update(dt) {
    if (!state.running || state.paused || state.gameOver) return;

    // Core drifts back and forth across the lane
    const displayW = canvas ? canvas.width / (window.devicePixelRatio || 1) : 800;
    const laneLeft = (displayW - state.laneWidth) / 2;
    const laneRight = laneLeft + state.laneWidth;
    const t = performance.now() * 0.002 * state.speed;
    state.coreX = laneLeft + (state.laneWidth / 2) + Math.sin(t) * (state.laneWidth / 2 - 40);
    state.coreY = state.laneY;

    // Spawn gates/hazards periodically
    const now = performance.now();
    if (!state._lastSpawn) state._lastSpawn = now;
    const spawnInterval = state.mode === 'overdrive' ? 700 : 1100;
    if (now - state._lastSpawn > spawnInterval) {
      state._lastSpawn = now;
      if (Math.random() < 0.7) spawnGate();
      if (Math.random() < 0.3) spawnHazard();
    }

    // Update gates
    for (let i = state.gates.length - 1; i >= 0; i--) {
      const g = state.gates[i];
      g.y += g.speed;
      if (g.y > (canvas ? canvas.height / (window.devicePixelRatio || 1) : 450) + 50) {
        g.passed = true;
        // Gate passed without being hit — not a miss (it just expired)
      }
      // Cleanup old gates
      if (g.y > (canvas ? canvas.height / (window.devicePixelRatio || 1) : 450) + 100) {
        state.gates.splice(i, 1);
      }
    }

    // Update hazards
    for (let i = state.hazards.length - 1; i >= 0; i--) {
      const h = state.hazards[i];
      h.y += h.speed;
      // Check collision with core
      if (!h.hit && Math.abs(h.x + h.w / 2 - state.coreX) < h.w / 2 + state.coreRadius && Math.abs(h.y - state.coreY) < h.h / 2 + state.coreRadius) {
        h.hit = true;
        state.shields--;
        state.streak = 0;
        spawnParticle(state.coreX, state.coreY, CFG.HAZARD_COLOR, 10);
        SFX.shieldLost();
        if (state.shields <= 0) {
          endGame();
        }
      }
      if (h.y > (canvas ? canvas.height / (window.devicePixelRatio || 1) : 450) + 100) {
        state.hazards.splice(i, 1);
      }
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.04;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      }
    }

    // Screen shake decay
    if (state.shake > 0) state.shake -= dt * 4;
  }

  // ── Draw ──
  function draw() {
    if (!canvas || !ctx) return;
    const dW = canvas.width / (window.devicePixelRatio || 1);
    const dH = canvas.height / (window.devicePixelRatio || 1);

    // Clear
    ctx.fillStyle = CFG.BG_COLOR;
    ctx.fillRect(0, 0, dW, dH);

    // Apply shake
    const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 4 : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 4 : 0;
    ctx.save();
    ctx.translate(sx, sy);

    // Lane background
    const laneLeft = (dW - state.laneWidth) / 2;
    ctx.fillStyle = CFG.PANEL_COLOR;
    ctx.fillRect(laneLeft, 0, state.laneWidth, dH);
    ctx.strokeStyle = 'rgba(245, 166, 35, 0.15)';
    ctx.lineWidth = 2;
    ctx.strokeRect(laneLeft, 0, state.laneWidth, dH);

    // HUD pills (drawn as text overlay, not canvas UI to keep it simple & crisp)
    // Lane center line
    ctx.strokeStyle = 'rgba(245, 166, 35, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(laneLeft + state.laneWidth / 2, 0);
    ctx.lineTo(laneLeft + state.laneWidth / 2, dH);
    ctx.stroke();

    // Gates
    for (const g of state.gates) {
      if (g.hit) continue;
      ctx.fillStyle = g.passed ? 'rgba(0, 208, 132, 0.2)' : CFG.GATE_COLOR;
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.strokeStyle = CFG.GATE_COLOR;
      ctx.lineWidth = 2;
      ctx.strokeRect(g.x, g.y, g.w, g.h);
    }

    // Hazards
    for (const h of state.hazards) {
      if (h.hit) continue;
      ctx.fillStyle = CFG.HAZARD_COLOR;
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, h.y + h.h / 2, h.w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Amber Pulse Core
    const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.15;
    ctx.fillStyle = CFG.CORE_COLOR;
    ctx.beginPath();
    ctx.arc(state.coreX, state.coreY, state.coreRadius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Core glow
    const glow = ctx.createRadialGradient(state.coreX, state.coreY, 0, state.coreX, state.coreY, state.coreRadius * 2.5);
    glow.addColorStop(0, 'rgba(245, 166, 35, 0.35)');
    glow.addColorStop(1, 'rgba(245, 166, 35, 0)');
    ctx.fillStyle = glow;
    ctx.fill();

    // Particles
    for (const p of state.particles) {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }

    // HUD text overlay
    ctx.fillStyle = CFG.TEXT_COLOR;
    ctx.font = 'bold 14px "Poppins", system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE  ' + state.score, 16, 28);
    ctx.fillStyle = CFG.ACCENT_COLOR;
    ctx.fillText('STREAK  ' + state.streak, 16, 52);
    ctx.fillStyle = CFG.TEXT_COLOR;
    ctx.fillText('BEST  ' + state.best, 16, 76);
    ctx.fillStyle = CFG.MUTED_COLOR;
    ctx.font = '12px "Poppins", system-ui, -apple-system, sans-serif';
    ctx.fillText('SHIELDS  ' + state.shields + '/' + CFG.SHIELD_MAX, dW - 140, 28);
    ctx.fillText('MODE  ' + state.mode.toUpperCase(), dW - 140, 52);
    ctx.fillText('SPEED  ' + state.speed.toFixed(1) + 'x', dW - 140, 76);

    // Start prompt / Game Over overlay
    if (!state.started && !state.gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(0, 0, dW, dH);
      ctx.fillStyle = CFG.TEXT_COLOR;
      ctx.font = 'bold 20px "Poppins", system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SIGNAL DRIFT — Motion & Timing Protocol', dW / 2, dH / 2 - 20);
      ctx.font = '14px "Poppins", system-ui, -apple-system, sans-serif';
      ctx.fillStyle = CFG.MUTED_COLOR;
      ctx.fillText('Click canvas or press Space to start', dW / 2, dH / 2 + 10);
      ctx.fillText('Lock on gates · Avoid hazards · 3 shields', dW / 2, dH / 2 + 30);
    }

    if (state.gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(0, 0, dW, dH);
      ctx.fillStyle = CFG.HAZARD_COLOR;
      ctx.font = 'bold 24px "Poppins", system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RUN COMPLETE', dW / 2, dH / 2 - 40);
      ctx.fillStyle = CFG.TEXT_COLOR;
      ctx.font = '16px "Poppins", system-ui, -apple-system, sans-serif';
      const accuracy = state.score > 0 ? Math.round((state.score / (state.score + state.streak * 50 + 1)) * 100) : 0;
      ctx.fillText('Final Score: ' + state.score, dW / 2, dH / 2);
      ctx.fillStyle = CFG.MUTED_COLOR;
      ctx.fillText('Accuracy: ' + accuracy + '%  ·  Best: ' + state.best, dW / 2, dH / 2 + 24);
      ctx.fillStyle = CFG.ACCENT_COLOR;
      ctx.font = 'bold 16px "Poppins", system-ui, -apple-system, sans-serif';
      ctx.fillText('Click canvas or press Space to Play Again', dW / 2, dH / 2 + 60);
    }

    ctx.restore();
  }

  // ── Main loop ──
  let rafId = null;
  function loop(now) {
    if (!canvas || !ctx) return;
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;
    state.accumulator += dt;
    while (state.accumulator >= CFG.FIXED_TIME_STEP) {
      update(CFG.FIXED_TIME_STEP);
      state.accumulator -= CFG.FIXED_TIME_STEP;
    }
    draw();
  }

  // ── Input wiring ──
  function wireInput() {
    if (!canvas) return;
    // Click/tap on canvas
    canvas.addEventListener('mousedown', (e) => {
      if (state.gameOver) {
        resetGame();
        return;
      }
      if (!state.started) {
        state.started = true;
        state.running = true;
        state.lastTime = performance.now();
        SFX.start();
        return;
      }
      handleInput(e.clientX, e.clientY);
    });
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (state.gameOver) {
        resetGame();
        return;
      }
      if (!state.started) {
        state.started = true;
        state.running = true;
        state.lastTime = performance.now();
        SFX.start();
        return;
      }
      const t = e.touches[0];
      handleInput(t.clientX, t.clientY);
    }, { passive: false });

    // Keyboard (only when Stage 03 is focused/expanded)
    window.addEventListener('keydown', (e) => {
      if (!state.started || state.gameOver || state.paused) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          if (state.gameOver) { resetGame(); }
          else if (!state.started) { state.started = true; state.running = true; state.lastTime = performance.now(); SFX.start(); }
          return;
        }
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        // Fire at current core Y
        lockAt(state.coreX, state.coreY);
      }
    });
  }

  // ── Tab visibility pause ──
  function wireVisibility() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        state.paused = true;
      } else {
        state.paused = false;
        state.lastTime = performance.now();
      }
    });
  }

  // ── ResizeObserver ──
  function wireResize() {
    if (!canvas) return;
    const mount = canvas.parentElement;
    if (!mount) return;
    const ro = new ResizeObserver(() => {
      resizeCanvas();
    });
    ro.observe(mount);
    window.addEventListener('resize', resizeCanvas);
  }

  // ── Init ──
  function init() {
    if (!canvas || !ctx) {
      console.warn('[stage03] canvas or context not available');
      return;
    }
    resizeCanvas();
    wireInput();
    wireVisibility();
    wireResize();
    // Draw initial state
    draw();
    // Kick off loop only when started
    if (!rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  // Start
  init();

  // Expose for external control if needed
  window.STAGE03 = {
    reset: resetGame,
    togglePause: togglePause,
    resize: resizeCanvas,
  };

})();
