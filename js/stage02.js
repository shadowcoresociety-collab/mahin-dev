/* ── Stage 02 — Psychology &amp; State Lab │ Interactive MCQ dossier ── */
(function () {
  'use strict';

  // ── Config ──
  const CFG = {
    FAIR_SOUND_URL: './assets/sfx/fair-tone.mp3',
    DARK_SOUND_URL: './assets/sfx/dark-tone.mp3',
    RESULT_SOUND_URL: './assets/sfx/result-tone.mp3',
    AUTO_ADVANCE_MS: 350,
  };

  // ── State ──
  const state = {
    gender: null,
    nickname: '',
    honorific: '',
    answers: [],
    currentQ: 0,
    locked: false,
    questions: [
      {
        id: 'q1',
        text: 'How are you doing?',
        options: [
          { id: 'q1a', label: 'Fine, thanks' },
          { id: 'q1b', label: 'Strange, actually' },
          { id: 'q1c', label: 'Not telling you' },
          { id: 'q1d', label: 'Why do you ask?' },
        ],
      },
      {
        id: 'q2',
        text: 'Are you single?',
        options: [
          { id: 'q2a', label: 'Yes, very' },
          { id: 'q2b', label: 'Taken' },
          { id: 'q2c', label: 'Complicated' },
          { id: 'q2d', label: 'None of your business' },
        ],
      },
      {
        id: 'q3',
        text: "Have you ever tasted your poop?",
        options: [
          { id: 'q3a', label: 'Never!' },
          { id: 'q3b', label: 'Accidentally' },
          { id: 'q3c', label: 'Curious once' },
          { id: 'q3d', label: 'Regularly' },
        ],
      },
    ],
    answers: [],
  };

  // ── Scenery map ──
  const SCENERY = {
    gender: { bg: 'linear-gradient(135deg, #0a0a0a 0%, #1a1410 60%, #2d2215 100%)', fg: 'radar' },
    q1_calm: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #0d1b2a 100%)', fg: 'twilight' },
    q1_strange: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #1a0a2a 100%)', fg: 'neonRain' },
    q1_secret: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #1a1512 100%)', fg: 'electric' },
    q1_why: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #2a0a0a 100%)', fg: 'fog' },
    q2_single: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #0a1a2a 100%)', fg: 'starfield' },
    q2_taken: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #1a101a 100%)', fg: 'eclipse' },
    q2_complicated: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #1a1a15 100%)', fg: 'interference' },
    q2_business: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #1a0a0a 100%)', fg: 'highway' },
    q3_never: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #151a0a 100%)', fg: 'biohazard' },
    q3_accident: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #1a1a10 100%)', fg: 'sterile' },
    q3_curious: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #0a0a1a 100%)', fg: 'crt' },
    q3_regularly: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #1a0a0a 100%)', fg: 'void' },
    result: { bg: 'linear-gradient(180deg, #0a0a0a 0%, #15120a 100%)', fg: 'spotlight' },
  };

  // ── DOM refs ──
  const genderMaleBtn = document.getElementById('pg2-gender-male');
  const genderFemaleBtn = document.getElementById('pg2-gender-female');
  const btnNext1 = document.getElementById('pg2-btn-next-1');
  const muteBtn = document.getElementById('pg-mute-btn');
  const volumeSlider = document.getElementById('volume-slider');
  const testFairBtn = document.getElementById('test-fair-btn');
  const testDarkBtn = document.getElementById('test-dark-btn');
  const nicknameInput = document.getElementById('pg2-nickname-input');
  const btnSetNickname = document.getElementById('pg2-btn-set-nickname');
  const btnBack2 = document.getElementById('pg2-btn-back-2');
  const btnNext2 = document.getElementById('pg2-btn-next-2');
  const btnBack3 = document.getElementById('pg2-btn-back-3');
  const btnRestart = document.getElementById('pg2-btn-restart');
  const btnCopy = document.getElementById('pg2-btn-copy');
  const qOptions = document.getElementById('pg2-q-options');
  const qText = document.getElementById('pg2-q-text');
  const qProgress = document.getElementById('pg2-q-progress');
  const qNameSpan = document.getElementById('pg2-q-name');
  const previewName = document.getElementById('pg2-preview-name');
  const previewHonorific = document.getElementById('pg2-preview-honorific');
  const scoreValue = document.getElementById('pg2-score-value');
  const scoreLabel = document.getElementById('pg2-score-label');
  const dossierBody = document.getElementById('pg2-dossier-body');
  const verdictIcon = document.getElementById('pg2-verdict-icon');
  const verdictText = document.getElementById('pg2-verdict-text');
  const hudStatus = document.getElementById('pg2-hud-status');
  const statusBadge = document.querySelector('.pg2-status-badge');

  // ── Audio system ──
  let muted = false;
  let volume = 0.7;
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    return audioCtx;
  }

  function playBeep(freq, type = 'square') {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.1, t + 0.15);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  function playSound(url) {
    if (muted) return;
    const audio = new Audio(url);
    audio.volume = volume;
    audio.play().catch(() => {
      const f = url.includes('fair') ? 880 : 330;
      playBeep(f);
    });
  }

  function playFair() { playSound(CFG.FAIR_SOUND_URL); }
  function playDark() { playSound(CFG.DARK_SOUND_URL); }
  function playResult() { playSound(CFG.RESULT_SOUND_URL); }

  // Safe SFX stub — user will supply real audio files later
  if (!window.ACTPlaygroundSFX) {
    window.ACTPlaygroundSFX = { play: () => {} };
  }

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? '🔇 Unmute' : '🔊 Mute';
  });
  if (volumeSlider) volumeSlider.addEventListener('input', (e) => {
    volume = parseFloat(e.target.value);
  });
  if (testFairBtn) testFairBtn.addEventListener('click', playFair);
  if (testDarkBtn) testDarkBtn.addEventListener('click', playDark);

  // ── Stage 02: MCQ Logic ──
  function showStep(stepId) {
    document.querySelectorAll('.pg2-step').forEach(s => s.classList.remove('pg2-step-active'));
    document.getElementById(stepId).classList.add('pg2-step-active');
  }

  function setHud(text, badgeClass = 'status-idle') {
    hudStatus.textContent = text;
    statusBadge.className = 'pg2-status-badge ' + badgeClass;
    statusBadge.textContent = badgeClass;
  }

  function setScenery(key) {
    const s = SCENERY[key];
    if (!s) return;
    const bg = document.getElementById('pg2-scenery-bg');
    const fg = document.getElementById('pg2-scenery-fg');
    bg.style.background = s.bg;
    fg.className = 'pg2-scenery-fg scenery-' + s.fg;
  }

  // Gender selection — auto-advance, NO Next button
  genderMaleBtn.addEventListener('click', () => {
    state.gender = 'male';
    state.honorific = 'Mr.';
    genderMaleBtn.classList.add('selected');
    genderFemaleBtn.classList.remove('selected');
    setScenery('gender');
    setHud('Gender selected — Mr.', 'status-idle');
    showStep('pg2-step-2');
  });
  genderFemaleBtn.addEventListener('click', () => {
    state.gender = 'female';
    state.honorific = 'Mrs.';
    genderFemaleBtn.classList.add('selected');
    genderMaleBtn.classList.remove('selected');
    setScenery('gender');
    setHud('Gender selected — Mrs.', 'status-idle');
    showStep('pg2-step-2');
  });

  // Nickname input
  const nicknamePresets = ['Mahin', 'Rafi', 'Aria', 'Kai', 'Nova'];
  const chipRow = document.getElementById('pg2-chip-row');
  nicknamePresets.forEach(name => {
    const chip = document.createElement('button');
    chip.className = 'pg2-chip';
    chip.textContent = name;
    chip.addEventListener('click', () => {
      nicknameInput.value = name;
      nicknameInput.dispatchEvent(new Event('input'));
    });
    chipRow.appendChild(chip);
  });

  nicknameInput.addEventListener('input', () => {
    const val = nicknameInput.value.trim();
    state.nickname = val;
    btnNext2.disabled = !val;
    previewName.textContent = val || '—';
    previewHonorific.textContent = state.honorific;
  });

  if (btnSetNickname) btnSetNickname.addEventListener('click', () => {
    const val = nicknameInput.value.trim();
    if (!val) return;
    state.nickname = val;
    setHud('Nickname locked — ' + state.honorific + ' ' + val, 'status-idle');
    btnNext2.disabled = false;
  });

  if (btnBack2) btnBack2.addEventListener('click', () => {
    showStep('pg2-step-1');
  });

  btnNext2.addEventListener('click', () => {
    if (!state.nickname) return;
    showStep('pg2-step-3');
    loadQuestion(0);
    setScenery('gender');
  });

  // MCQ flow
  function loadQuestion(idx) {
    if (idx >= state.questions.length) {
      showResult();
      return;
    }
    const q = state.questions[idx];
    qProgress.textContent = (idx + 1) + '/3';
    qNameSpan.textContent = state.honorific + ' ' + state.nickname;
    qText.textContent = q.text;
    qOptions.innerHTML = '';
    q.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'pg2-q-opt';
      btn.textContent = opt.label;
      btn.dataset.optId = opt.id;
      btn.addEventListener('click', () => selectAnswer(idx, opt.id, opt.label));
      qOptions.appendChild(btn);
    });
    btnBack3.disabled = idx === 0;
  }

  function selectAnswer(qIdx, optId, optLabel) {
    state.answers.push({ q: state.questions[qIdx].text, a: optLabel });
    const btns = qOptions.querySelectorAll('.pg2-q-opt');
    btns.forEach(b => b.classList.remove('selected'));
    const sel = qOptions.querySelector('[data-opt-id="' + optId + '"]');
    if (sel) sel.classList.add('selected');

    // Scenery per answer
    const q = state.questions[qIdx];
    const key = 'q' + (qIdx + 1) + '_' + optId.charAt(1);
    setScenery(key);

    // Sound hook
    window.ACTPlaygroundSFX.play(qIdx === 2 ? 'RESULT' : 'FAIR');

    setTimeout(() => {
      state.currentQ = qIdx + 1;
      if (qIdx + 1 < state.questions.length) {
        loadQuestion(qIdx + 1);
      } else {
        showResult();
      }
    }, CFG.AUTO_ADVANCE_MS);
  }

  btnBack3.addEventListener('click', () => {
    state.answers.pop();
    state.currentQ--;
    loadQuestion(state.currentQ);
  });

  // Result slide
  function computeScore() {
    let base = 0;
    state.answers.forEach((a, i) => {
      base += (a.label === 'Never!' || a.label === 'Fine, thanks' || a.label === 'Yes, very') ? 2 : 1;
    });
    let hash = 0;
    for (let i = 0; i < state.nickname.length; i++) {
      hash = ((hash << 5) - hash + state.nickname.charCodeAt(i)) | 0;
    }
    const mod = Math.abs(hash) % 3;
    const score = Math.min(10, Math.max(0, base + mod));
    return score;
  }

  function showResult() {
    const score = computeScore();
    const scoreEl = document.getElementById('pg2-score-value');
    let displayed = 0;
    const interval = setInterval(() => {
      displayed++;
      scoreValue.textContent = displayed;
      if (displayed >= score) clearInterval(interval);
    }, 60);

    const verdictMap = [
      { range: [0, 3], icon: '🌀', text: 'Unstable — proceed with caution.' },
      { range: [4, 6], icon: '🧠', text: 'Within normal parameters.' },
      { range: [7, 8], icon: '🎯', text: 'Stable subject.' },
      { range: [9, 10], icon: '✨', text: 'Exceptional profile.' },
    ];
    const verdict = verdictMap.find(v => score >= v.range[0] && score <= v.range[1]) || verdictMap[verdictMap.length - 1];
    verdictIcon.textContent = verdict.icon;
    verdictText.textContent = verdict.text;

    let dossierHtml = '';
    state.answers.forEach((a, i) => {
      dossierHtml += '<div class="pg2-dossier-entry"><span class="pg2-d-q">Q' + (i + 1) + ':</span> <span class="pg2-d-qtext">' + escapeHtml(a.q) + '</span><span class="pg2-d-ans">' + escapeHtml(a.a) + '</span></div>';
    });
    dossierBody.innerHTML = dossierHtml;

    document.getElementById('pg2-dossier-id').textContent = 'ID: #' + Math.floor(Math.random() * 90000 + 10000);
    showStep('pg2-step-4');
    setScenery('result');
    window.ACTPlaygroundSFX.play('RESULT');
  }

  function escapeHtml(t) {
    return t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  }

  btnRestart.addEventListener('click', () => {
    state.gender = null;
    state.nickname = '';
    state.honorific = '';
    state.answers = [];
    state.currentQ = 0;
    genderMaleBtn.classList.remove('selected');
    genderFemaleBtn.classList.remove('selected');
    nicknameInput.value = '';
    previewName.textContent = '—';
    previewHonorific.textContent = 'Mr.';
    btnNext2.disabled = true;
    scoreValue.textContent = '—';
    verdictIcon.textContent = '—';
    verdictText.textContent = '—';
    dossierBody.innerHTML = '';
    document.getElementById('pg2-dossier-id').textContent = 'ID: —';
    showStep('pg2-step-1');
    setScenery('gender');
    setHud('Welcome to the Lab', 'status-idle');
  });

  btnCopy.addEventListener('click', () => {
    const text = 'Psychology & State Lab Dossier\n' +
      'Subject: ' + state.honorific + ' ' + state.nickname + '\n' +
      'Score: ' + document.getElementById('pg2-score-value').textContent + '/10\n' +
      state.answers.map((a, i) => 'Q' + (i + 1) + ': ' + a.q + ' \\u2192 ' + a.a).join('\n');
    navigator.clipboard.writeText(text).then(() => {
      btnCopy.textContent = 'Copied!';
      setTimeout(() => btnCopy.textContent = 'Copy Dossier', 1500);
    });
  });

  // ── Stage 01: Upload Zone ──
  const uploadZone = document.getElementById('pg-upload-zone');
  const fileInput = document.getElementById('pg-file-input');
  const dropOverlay = document.getElementById('pg-drop-overlay');
  const previewCanvas = document.getElementById('pg-preview-canvas');
  const pixelReadout = document.getElementById('pg-pixel-readout');
  const bucketResult = document.getElementById('pg-bucket-value');
  const resetBtn = document.getElementById('pg-reset-btn');
  const classifier = document.getElementById('pg-classifier');
  const pgHudStatus = document.getElementById('pg-hud-status');

  function processImageFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = previewCanvas;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = Math.min(img.width, 400);
        canvas.height = Math.max(1, Math.round(img.height * (canvas.width / img.width)));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Compute average luminance
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let sum = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] > 0) {
            sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            count++;
          }
        }
        const lum = count > 0 ? Math.round(sum / count) : 0;
        if (pixelReadout) pixelReadout.textContent = 'Luminance: ' + lum;
        if (bucketResult) {
          bucketResult.textContent = lum < 128 ? 'Dark' : 'Fair';
          bucketResult.className = 'pg-bucket-value bucket-' + (lum < 128 ? 'dark' : 'fair');
        }
        if (classifier) classifier.style.display = 'block';
        if (pgHudStatus) pgHudStatus.textContent = 'Image loaded — Luminance: ' + lum;
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  if (uploadZone) {
    uploadZone.addEventListener('click', () => {
      if (fileInput) fileInput.click();
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) processImageFile(e.target.files[0]);
    });
  }

  // Drag and drop
  if (uploadZone) {
    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = '#f5a623';
    });
    uploadZone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = '';
    });
    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = '';
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0])
        processImageFile(e.dataTransfer.files[0]);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (previewCanvas) {
        const ctx = previewCanvas.getContext('2d');
        ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      }
      if (pixelReadout) pixelReadout.textContent = 'Luminance: —';
      if (bucketResult) {
        bucketResult.textContent = '—';
        bucketResult.className = 'pg-bucket-value bucket-neutral';
      }
      if (classifier) classifier.style.display = 'none';
      if (pgHudStatus) pgHudStatus.textContent = 'Ready · Drop an image';
      if (fileInput) fileInput.value = '';
    });
  }

  // ── All Expand / Exit Fullscreen Buttons (fs-01..fs-06) ──
  function toggleFullscreen(btnId, frameId) {
    const btn = document.getElementById(btnId);
    const frame = document.getElementById(frameId);
    if (!btn || !frame) return;
    const isExpanded = frame.classList.contains('is-expanded') || document.fullscreenElement === frame;

    if (isExpanded) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      frame.classList.remove('is-expanded');
      btn.textContent = 'Expand';
    } else {
      if (frame.requestFullscreen) {
        frame.requestFullscreen().then(() => {
          frame.classList.add('is-expanded');
          btn.textContent = 'Exit Fullscreen';
        }).catch(() => {
          frame.classList.add('is-expanded');
          btn.textContent = 'Exit Fullscreen';
        });
      } else {
        frame.classList.add('is-expanded');
        btn.textContent = 'Exit Fullscreen';
      }
    }
  }

  for (let i = 1; i <= 6; i++) {
    const btnId = 'fs-0' + i;
    const frameId = 'frame-0' + i;
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFullscreen(btnId, frameId);
      });
    }
  }

  // Esc key exits fullscreen via fullscreenchange event
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      for (let i = 1; i <= 6; i++) {
        const btn = document.getElementById('fs-0' + i);
        const frame = document.getElementById('frame-0' + i);
        if (frame) frame.classList.remove('is-expanded');
        if (btn) btn.textContent = 'Expand';
      }
    }
  });

  // Initialize
  setScenery('gender');
})();