/* ── Mahin: Stage 02 — Psychology & State Lab │ Interactive MCQ dossier ── */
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

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? '🔇 Unmute' : '🔊 Mute';
  });
  volumeSlider.addEventListener('input', (e) => {
    volume = parseFloat(e.target.value);
  });
  testFairBtn.addEventListener('click', playFair);
  testDarkBtn.addEventListener('click', playDark);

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
    if (state.locked) return;
    state.gender = 'male';
    state.honorific = 'Mr.';
    genderMaleBtn.classList.add('selected');
    genderFemaleBtn.classList.remove('selected');
    btnNext1.disabled = false;
    setScenery('gender');
    setHud('Gender selected — Mr.', 'status-idle');
    state.locked = true;
    setTimeout(() => {
      state.locked = false;
      setHud('Gender locked — ' + state.honorific, 'status-idle');
      showStep('pg2-step-2');
    }, CFG.AUTO_ADVANCE_MS);
  });
  genderFemaleBtn.addEventListener('click', () => {
    if (state.locked) return;
    state.gender = 'female';
    state.honorific = 'Mrs.';
    genderFemaleBtn.classList.add('selected');
    genderMaleBtn.classList.remove('selected');
    btnNext1.disabled = false;
    setScenery('gender');
    setHud('Gender selected — Mrs.', 'status-idle');
    state.locked = true;
    setTimeout(() => {
      state.locked = false;
      setHud('Gender locked — ' + state.honorific, 'status-idle');
      showStep('pg2-step-2');
    }, CFG.AUTO_ADVANCE_MS);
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
    btnNext2.disabled = !val;
    previewName.textContent = val || '—';
    previewHonorific.textContent = state.honorific;
  });

  btnSetNickname.addEventListener('click', () => {
    const val = nicknameInput.value.trim();
    if (!val) return;
    state.nickname = val;
    setHud('Nickname locked — ' + state.honorific + ' ' + val, 'status-idle');
    btnNext2.disabled = false;
  });

  btnBack2.addEventListener('click', () => {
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
      btn.addEventListener('click', () => selectAnswer(idx, optId, opt.label));
      qOptions.appendChild(btn);
    });
    btnBack3.disabled = idx === 0;
  }

  function selectAnswer(qIdx, optId, optLabel) {
    if (state.locked) return;
    state.locked = true;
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
      state.locked = false;
      state.currentQ = qIdx + 1;
      if (qIdx + 1 < state.questions.length) {
        loadQuestion(qIdx + 1);
      } else {
        showResult();
      }
    }, CFG.AUTO_ADVANCE_MS);
  }

  btnBack3.addEventListener('click', () => {
    if (state.locked) return;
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
    return t.replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  }

  btnRestart.addEventListener('click', () => {
    state.gender = null;
    state.nickname = '';
    state.honorific = '';
    state.answers = [];
    state.currentQ = 0;
    genderMaleBtn.classList.remove('selected');
    genderFemaleBtn.classList.remove('selected');
    btnNext1.disabled = true;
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

  // Initialize
  setScenery('gender');
})();