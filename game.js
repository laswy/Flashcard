/* ================================================================
   Vocabulary Rain — game.js
   Falling vocabulary typing mini-game
   ================================================================ */

'use strict';

/* ================================================================
   CONFIG
   ================================================================ */

const DIFF = {
  easy: {
    label:     'Easy',
    speed:     42,        // px / sec at game start
    spawnMs:   3600,      // ms between spawns
    maxScreen: 3,         // max words on screen simultaneously
    maxLen:    8,         // only show words with english.length <= this
    accel:     10,        // px/sec added every 30 s
  },
  normal: {
    label:     'Normal',
    speed:     68,
    spawnMs:   2600,
    maxScreen: 5,
    maxLen:    14,
    accel:     14,
  },
  hard: {
    label:     'Hard',
    speed:     105,
    spawnMs:   1800,
    maxScreen: 7,
    maxLen:    99,
    accel:     20,
  },
  expert: {
    label:     'Expert',
    speed:     150,
    spawnMs:   950,
    maxScreen: 10,
    maxLen:    99,
    accel:     28,
  },
};

const MODE = {
  survival: { label: 'Survival',        lives: 3,        infinite: true,  dailyN: 0  },
  practice: { label: 'Practice',        lives: Infinity, infinite: true,  dailyN: 0  },
  daily:    { label: 'Daily Challenge', lives: 3,        infinite: false, dailyN: 25 },
  learn:    { label: 'Learn',           lives: Infinity, infinite: true,  dailyN: 0  },
  guided:   { label: 'Gõ có gợi ý',     lives: Infinity, infinite: false, dailyN: 15 },
};

const DAILY_DC  = { ...DIFF.normal, speed: 45, spawnMs: 5500, maxScreen: 2, maxLen: 10, accel: 0 };
const GUIDED_DC = { label: 'Guided', speed: 0, spawnMs: 500, maxScreen: 1, maxLen: 7, accel: 0 };
const LEARN_MAX_LEN = 12;
const AUTO_HINT_SEC = 5;

const LEARN_DC = {
  label:     'Learn',
  speed:     60,
  spawnMs:   700,
  maxScreen: 1,
  maxLen:    99,
  accel:     0,
};

/* Category → CSS color + rgb for glow */
const CAT_COLOR = {
  'ISO Terms':            ['#4f6ef7', '79,110,247'],
  'Audit':                ['#8b5cf6', '139,92,246'],
  'Quality Control':      ['#10b981', '16,185,129'],
  'Production':           ['#f59e0b', '245,158,11'],
  'Mechanical Parts':     ['#06b6d4', '6,182,212'],
  'Purchasing':           ['#f97316', '249,115,22'],
  'Logistics':            ['#84cc16', '132,204,22'],
  'Kaizen':               ['#ec4899', '236,72,153'],
  'QCC':                  ['#14b8a6', '20,184,166'],
  'Office Email':         ['#6366f1', '99,102,241'],
  'Meeting English':      ['#a78bfa', '167,139,250'],
  'Customer Complaint':   ['#ef4444', '239,68,68'],
  'Supplier Management':  ['#0ea5e9', '14,165,233'],
  'Safety & Environment':   ['#22c55e', '34,197,94'],
  'Business Communication': ['#f59e0b', '245,158,11'],
  'HR & Admin':             ['#a78bfa', '167,139,250'],
  'Engineering':            ['#06b6d4', '6,182,212'],
  'IT & Systems':           ['#10b981', '16,185,129'],
  'Problem Solving':        ['#ec4899', '236,72,153'],
  'Quality Tools':          ['#0ea5e9', '14,165,233'],
  'Six Sigma':              ['#8b5cf6', '139,92,246'],
};

const COMBO_LEVELS = [
  { min: 1,  mult: 1,  label: '' },
  { min: 3,  mult: 2,  label: '×2' },
  { min: 5,  mult: 3,  label: '×3' },
  { min: 8,  mult: 5,  label: '×5' },
  { min: 12, mult: 10, label: '×10 🔥' },
];

const LS_KEY = 'vocabrain_v1';

/* ================================================================
   STATE
   ================================================================ */

let words      = [];   // single-word cards (typing games)
let allWords   = [];   // all cards including phrases (learn mode)
let selMode    = 'survival';
let selDiff    = 'easy';

// Game runtime state — reset on each play
let G = {};

let rafId  = null;
let lastTs = null;

/* ================================================================
   DATA
   ================================================================ */

async function loadWords() {
  try {
    const res = await fetch('./data.json');
    if (!res.ok) throw new Error();
    const all = await res.json();
    allWords = all.filter(c => typeof c.english === 'string' && c.english.length >= 2);
    words    = allWords.filter(c => !c.english.includes(' '));
  } catch {
    allWords = FALLBACK;
    words    = FALLBACK;
    console.warn('data.json not loaded — using built-in fallback');
  }
}

/* ================================================================
   SCREEN HELPERS
   ================================================================ */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

/* ================================================================
   START SCREEN
   ================================================================ */

function selectMode(m) {
  selMode = m;
  document.querySelectorAll('.mode-card').forEach(el =>
    el.classList.toggle('active', el.dataset.mode === m)
  );
  // Daily and Learn use fixed settings; hide difficulty selector
  document.getElementById('diffBlock').style.display =
    (m === 'daily' || m === 'learn' || m === 'guided') ? 'none' : '';
}

function selectDiff(d) {
  selDiff = d;
  document.querySelectorAll('.diff-btn').forEach(el =>
    el.classList.toggle('active', el.dataset.diff === d)
  );
}

function renderHighScores() {
  const hs    = loadHs();
  const panel = document.getElementById('highScorePanel');
  const rows  = Object.entries(hs).filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6);

  if (!rows.length) { panel.innerHTML = ''; return; }

  panel.innerHTML = `
    <h3>🏆 Best Scores</h3>
    ${rows.map(([k, v]) => {
      const [m, d] = k.split('_');
      return `<div class="hs-row">
        <span>${MODE[m]?.label || m} · ${DIFF[d]?.label || d}</span>
        <strong>${v.toLocaleString()}</strong>
      </div>`;
    }).join('')}
  `;
}

/* ================================================================
   GAME START / STOP
   ================================================================ */

function startGame() {
  const isLearn = selMode === 'learn';
  const isGuided = selMode === 'guided';
  const dc      = { learn: LEARN_DC, daily: DAILY_DC, guided: GUIDED_DC }[selMode] || DIFF[selDiff];

  unlockSpeech();
  const mc      = MODE[selMode];

  // Build word pool
  let pool;
  if (isLearn) {
    pool = shuffle(allWords.filter(c => c.english.length <= LEARN_MAX_LEN));
  } else {
    pool = words.filter(c => c.english.length <= dc.maxLen);
    if (pool.length < 5) pool = [...words];
    if (selMode === 'daily') pool = dailyPool(pool, mc.dailyN);
    else if (isGuided) pool = shuffle(pool.filter(c => /^[A-Za-z]?[a-z]+$/.test(c.english))).slice(0, mc.dailyN);
    else pool = shuffle([...pool]);
  }

  G = {
    mode:         selMode,
    diff:         isLearn ? 'learn' : isGuided ? 'guided' : (selMode === 'daily' ? 'normal' : selDiff),
    dc, mc, pool,
    poolIdx:      0,
    falling:      [],
    score:        0,
    lives:        mc.lives === Infinity ? Infinity : mc.lives,
    maxLives:     mc.lives === Infinity ? Infinity : mc.lives,
    combo:        0,
    maxCombo:     0,
    correct:      0,
    misses:       0,
    elapsed:      0,
    spawnTimer:   0,
    paused:       false,
    over:         false,
    running:      true,
    dailyDone:    0,
    learnWaiting: false,
    learnCount:   0,
  };

  // HUD
  document.getElementById('hudLabel').textContent = isLearn
    ? '👁️ Learn Mode'
    : isGuided ? mc.label : `${mc.label} · ${dc.label}`;
  document.querySelector('.score-label').textContent = isLearn ? 'đã học' : 'điểm';

  renderLives();
  renderScore();
  renderCombo();
  renderAcc();

  // Toggle learn-mode class (CSS handles show/hide of type-area vs learn-bar)
  document.getElementById('gameScreen').classList.toggle('learn-mode', isLearn);
  document.getElementById('gameScreen').classList.toggle('guided-mode', isGuided);
  document.getElementById('typeHint').textContent = isGuided
    ? 'Gõ từng chữ cái · bí thì bấm Gợi ý' : 'Gõ từ tiếng Anh tương ứng...';

  document.querySelectorAll('.fw').forEach(el => el.remove());

  showScreen('gameScreen');

  if (!isLearn) {
    const inp = document.getElementById('gameInput');
    inp.value = '';
    inp.focus();
  } else {
    const statusEl = document.getElementById('learnStatus');
    if (statusEl) statusEl.textContent = '👁️ Xem và nghe để học từ vựng...';
    const cntEl = document.getElementById('learnCounter');
    if (cntEl) cntEl.textContent = `${allWords.length} từ trong bộ`;
  }

  lastTs = null;
  rafId  = requestAnimationFrame(gameLoop);
}

function stopGame() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  if (G) G.running = false;
}

/* ================================================================
   GAME LOOP
   ================================================================ */

function gameLoop(ts) {
  if (!G.running) return;

  if (!lastTs) lastTs = ts;
  const dt = Math.min((ts - lastTs) / 1000, 0.12); // cap delta time
  lastTs = ts;

  if (!G.paused && !G.over) update(dt);

  rafId = requestAnimationFrame(gameLoop);
}

function update(dt) {
  G.elapsed    += dt;
  G.spawnTimer += dt * 1000;

  const field  = document.getElementById('field');
  const fieldH = field.clientHeight;
  const hitY   = fieldH - 56; // danger zone top

  // Speed: learn mode constant; others accelerate every 30s
  const speed = G.dc.speed + (G.mode === 'learn' ? 0 : Math.floor(G.elapsed / 30) * G.dc.accel);

  // ---- Spawn ----
  const activeCount = G.falling.filter(f => !f.removed).length;
  const canSpawn = G.mode === 'learn'
    ? (!G.learnWaiting && activeCount === 0 && G.spawnTimer >= G.dc.spawnMs)
    : (activeCount < G.dc.maxScreen && G.spawnTimer >= G.dc.spawnMs);

  if (canSpawn) {
    G.spawnTimer = 0;
    spawnWord(field, speed);
  }

  if (G.mode === 'guided') updateGuided(dt);

  // ---- Update positions ----
  const toRemove = [];

  for (const fw of G.falling) {
    if (fw.removed) continue;

    fw.y += fw.speed * dt;
    fw.el.style.transform = `translateY(${fw.y}px)`;

    // Danger zone coloring
    if (fw.y > hitY - 90) fw.el.classList.add('fw-danger');

    // Word reached bottom
    if (fw.y > hitY && !fw.removed) {
      toRemove.push(fw);
      if (G.mode === 'learn') handleLearnReveal(fw);
      else handleMiss(fw);
    }
  }

  toRemove.forEach(fw => removeWord(fw));

  // ---- Daily completion check ----
  if (!G.mc.infinite &&
      G.dailyDone >= G.pool.length &&
      G.falling.filter(f => !f.removed).length === 0) {
    endGame(true);
  }
}

/* ================================================================
   SPAWN WORD
   ================================================================ */

function spawnWord(field, speed) {
  // Pick card
  let card;
  if (!G.mc.infinite) {
    if (G.poolIdx >= G.pool.length) return;
    card = G.pool[G.poolIdx++];
    G.dailyDone++;
  } else {
    // Infinite: shuffle when exhausted, avoid duplicates on screen
    const activeIds = new Set(G.falling.filter(f => !f.removed).map(f => f.card.id));
    let tries = 0;
    do {
      if (G.poolIdx >= G.pool.length) {
        G.pool = shuffle([...G.pool]);
        G.poolIdx = 0;
      }
      card = G.pool[G.poolIdx++];
      tries++;
    } while (activeIds.has(card.id) && tries < 12);
  }

  if (!card) return;

  // Build DOM element
  const [color, rgb] = CAT_COLOR[card.category] || ['#4f6ef7', '79,110,247'];
  const isLearn = G.mode === 'learn';
  const isDaily = G.mode === 'daily';
  const isGuided = G.mode === 'guided';
  const centered = isLearn || isDaily || isGuided;
  const vi      = simplifyVi(card.vietnamese);

  const el = document.createElement('div');
  el.className = isLearn ? 'fw fw-learn' : (isDaily ? 'fw fw-daily' : isGuided ? 'fw fw-guided' : 'fw');
  el.style.setProperty('--fw-color', color);
  el.style.setProperty('--fw-rgb', rgb);
  el.innerHTML = `
    <div class="fw-vi">${escH(vi)}</div>
    <div class="fw-cat">${escH(card.category)}</div>
    <div class="fw-en ${isDaily ? 'fw-en-show' : ''}">${escH(card.english)}</div>
    ${isGuided ? '<div class="fw-slots"></div>' : ''}
    <div class="fw-hint" data-hint></div>
  `;

  // Auto-speak when word appears in daily mode
  if (isDaily) {
    setTimeout(() => speakDailyCard(card), 200);
  }

  field.appendChild(el);

  const maxX = Math.max(0, field.clientWidth - el.offsetWidth);
  const x    = centered ? Math.round(maxX / 2) : pickX(maxX);

  el.style.left = x + 'px';
  el.style.top  = '0px';
  el.style.transform = 'translateY(-90px)';

  const fw = {
    card,
    el,
    x,
    y:       isGuided ? Math.max(12, field.clientHeight * 0.2) : -90,
    speed:   isLearn ? speed : speed * (0.88 + Math.random() * 0.24),
    answer:  norm(card.english),
    removed: false,
    typed:   0,
    hints:   0,
    idle:    0,
  };

  G.falling.push(fw);

  if (isGuided) {
    renderSlots(fw);
    speak(card.english, 'en-US', 0.8);
  }
}

function pickX(maxX) {
  const taken = G.falling.filter(f => !f.removed).map(f => f.x);
  for (let i = 0; i < 10; i++) {
    const x = Math.floor(Math.random() * maxX);
    if (!taken.some(tx => Math.abs(tx - x) < 145)) return x;
  }
  return Math.floor(Math.random() * maxX);
}

function simplifyVi(s) {
  // Take text before / or ( to keep it short
  return (s || '').split('/')[0].split('(')[0].split('·')[0].trim();
}

/* ================================================================
   INPUT
   ================================================================ */

function onInput(e) {
  if (G.paused || G.over || G.mode === 'learn') return;
  if (G.mode === 'guided') { onGuidedInput(e.target); return; }
  const typed = norm(e.target.value);

  // Highlight partial matches
  G.falling.filter(f => !f.removed).forEach(fw => {
    const isHl = typed.length > 0 && fw.answer.startsWith(typed);
    fw.el.classList.toggle('fw-hl', isHl);
    const hintEl = fw.el.querySelector('[data-hint]');
    if (hintEl) hintEl.textContent = isHl ? e.target.value + '▎' : '';
  });

  // Exact match → correct!
  const match = G.falling.find(fw => !fw.removed && fw.answer === typed);
  if (match) {
    handleCorrect(match);
    e.target.value = '';
    // Clear all highlights
    G.falling.forEach(fw => {
      fw.el.classList.remove('fw-hl');
      const h = fw.el.querySelector('[data-hint]');
      if (h) h.textContent = '';
    });
  }
}

/* ================================================================
   CORRECT
   ================================================================ */

function handleCorrect(fw, basePoints = 10) {
  fw.removed = true;

  // Remove from falling array
  const idx = G.falling.indexOf(fw);
  if (idx !== -1) G.falling.splice(idx, 1);

  // Update game stats
  G.correct++;
  G.combo++;
  if (G.combo > G.maxCombo) G.maxCombo = G.combo;

  const mult   = getMultiplier();
  const points = basePoints * mult;
  G.score += points;

  // Visual: freeze position, clear transform, play pop
  const rect = fw.el.getBoundingClientRect();
  fw.el.style.top       = fw.y + 'px';
  fw.el.style.transform = 'none';
  fw.el.classList.remove('fw-hl', 'fw-danger');
  fw.el.classList.add('fw-correct');

  // Floating score text
  spawnFloat(rect.left + rect.width / 2, rect.top,
    mult > 1 ? `+${points} ×${mult}` : `+${points}`);

  setTimeout(() => fw.el.remove(), 420);

  renderScore();
  renderCombo();
  renderAcc();
}

/* ================================================================
   MISS (word hit bottom)
   ================================================================ */

const REVEAL_MS = 2300; // how long the answer stays visible

function handleMiss(fw) {
  fw.removed = true;
  G.misses++;
  G.combo = 0;

  // Stop falling — freeze at current rendered position
  fw.el.style.top       = fw.y + 'px';
  fw.el.style.transform = 'none';
  fw.el.classList.remove('fw-hl', 'fw-danger');

  // Reveal the English answer — the whole point of this game is learning!
  fw.el.classList.add('fw-reveal');
  const enEl = fw.el.querySelector('.fw-en');
  if (enEl) enEl.classList.add('fw-en-show');

  // Slide the card upward so the full card (including English answer ~115px)
  // stays inside the field and isn't clipped by overflow:hidden or the type-area.
  // We do this in the next animation frame so the browser records the start
  // position first and animates the top change via CSS transition.
  requestAnimationFrame(() => {
    const fieldH  = document.getElementById('field').clientHeight;
    const safeTop = fieldH - 125; // 125px ≈ card height + English row + margin
    if (fw.y > safeTop) {
      fw.el.style.top = safeTop + 'px';
    }
  });

  // Remove DOM element after the reveal animation finishes
  setTimeout(() => fw.el.remove(), REVEAL_MS + 200);

  // Lose a life
  if (G.mc.lives !== Infinity) {
    G.lives = Math.max(0, G.lives - 1);
    renderLives();

    // Flash field red
    const field = document.getElementById('field');
    field.classList.remove('flash');
    void field.offsetWidth;
    field.classList.add('flash');
    setTimeout(() => field.classList.remove('flash'), 420);

    // Show hint text
    const hint = document.getElementById('typeHint');
    hint.textContent = `💔 Miss! Đáp án: "${fw.card.english}" — hãy ghi nhớ nhé!`;
    hint.style.color = '#ef4444';
    setTimeout(() => {
      hint.textContent = 'Gõ từ tiếng Anh tương ứng...';
      hint.style.color = '';
    }, REVEAL_MS);

    if (G.lives <= 0) {
      // Delay game-over until the last reveal has finished showing
      setTimeout(() => endGame(false), REVEAL_MS + 100);
    }
  }

  renderCombo();
  renderAcc();
}

function removeWord(fw) {
  const idx = G.falling.indexOf(fw);
  if (idx !== -1) G.falling.splice(idx, 1);
}

/* ================================================================
   LEARN MODE — REVEAL & SPEAK
   ================================================================ */

function handleLearnReveal(fw) {
  fw.removed     = true;
  G.learnWaiting = true;
  G.learnCount++;

  // Freeze at current position
  fw.el.style.top       = fw.y + 'px';
  fw.el.style.transform = 'none';
  fw.el.classList.remove('fw-hl', 'fw-danger');
  fw.el.classList.add('fw-learn-reveal');

  // Show English answer in green
  const enEl = fw.el.querySelector('.fw-en');
  if (enEl) enEl.classList.add('fw-en-show');

  // Slide card up so it's fully visible above typing bar
  requestAnimationFrame(() => {
    const fieldH   = document.getElementById('field').clientHeight;
    const cardH    = fw.el.offsetHeight || 100;
    const safeTop  = Math.max(10, fieldH - cardH - 20);
    if (fw.y > safeTop) fw.el.style.top = safeTop + 'px';
  });

  renderScore();

  // Update learn counter
  const cntEl = document.getElementById('learnCounter');
  if (cntEl) cntEl.textContent = `${G.learnCount} từ đã học`;

  // Speak English then Vietnamese, then fade out and move to next word
  speakLearnCard(fw.card, () => {
    fw.el.style.transition = 'opacity 0.5s ease';
    fw.el.style.opacity    = '0';
    setTimeout(() => {
      fw.el.remove();
      G.learnWaiting = false;
      G.spawnTimer   = 0;   // reset timer → next word after spawnMs gap
    }, 560);
  });
}

async function speakLearnCard(card, onDone) {
  const game     = G;
  const statusEl = document.getElementById('learnStatus');
  const setStatus = (text, color) => { statusEl.textContent = text; statusEl.style.color = color || ''; };

  window.speechSynthesis?.cancel();

  setStatus(`🔊 ${card.english}`, '#818cf8');
  await speak(card.english, 'en-US', 0.82);
  if (G !== game || !game.running) return;

  const vi = simplifyVi(card.vietnamese);
  setStatus(`🔊 ${vi}`, '#10b981');
  await speak(vi, 'vi-VN', 0.85);
  if (G !== game || !game.running) return;

  setStatus('👁️ Xem và nghe để học từ vựng...');
  onDone();
}

async function speakDailyCard(card) {
  const game = G;
  if (!game.running) return;
  await speak(card.english, 'en-US', 0.82);
  if (G !== game || !game.running) return;
  await speak(simplifyVi(card.vietnamese), 'vi-VN', 0.85);
}

// iOS only allows speech after one utterance was started inside a tap handler.
function unlockSpeech() {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  synth.resume();
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}

let activeUtterance = null;

// Always resolves: iOS sometimes never fires onend, so a countdown (halted while paused) backs it up.
function speak(text, lang, rate) {
  return new Promise(resolve => {
    const synth  = window.speechSynthesis;
    const prefix = lang.slice(0, 2);
    const voices = synth ? synth.getVoices() : [];
    const voice  = voices.find(v => v.lang.replace('_', '-') === lang) || voices.find(v => v.lang.startsWith(prefix));
    const canSpeak = synth && (voice || !voices.length);
    let left = canSpeak ? 2500 + text.length * 120 : 1500;

    const finish = () => { clearInterval(timer); resolve(); };
    const timer  = setInterval(() => { if (!G.paused && (left -= 200) <= 0) finish(); }, 200);
    if (!canSpeak) return;

    const u = new SpeechSynthesisUtterance(text);
    u.lang  = lang;
    u.rate  = rate;
    if (voice) u.voice = voice;
    u.onend   = finish;
    u.onerror = () => { left = Math.min(left, 1500); };
    activeUtterance = u; // Safari drops the events of a garbage-collected utterance
    synth.speak(u);
  });
}

/* ================================================================
   GUIDED MODE — TYPE WITH HINTS
   ================================================================ */

function guidedWord() {
  return G.mode === 'guided' ? G.falling.find(f => !f.removed) : undefined;
}

function renderSlots(fw) {
  fw.el.querySelector('.fw-slots').innerHTML = [...fw.card.english].map((ch, i) =>
    `<span class="slot${i < fw.typed ? ' slot-on' : ''}">${i < fw.typed ? escH(ch) : ''}</span>`
  ).join('');
}

function onGuidedInput(input) {
  const fw = guidedWord();
  if (!fw) { input.value = ''; return; }

  const typed = norm(input.value);
  let ok = 0;
  while (ok < typed.length && typed[ok] === fw.answer[ok]) ok++;

  if (ok < typed.length) {
    fw.el.classList.remove('fw-wrong');
    void fw.el.offsetWidth;
    fw.el.classList.add('fw-wrong');
  }
  setGuidedProgress(fw, ok);
}

function setGuidedProgress(fw, count) {
  fw.typed = count;
  fw.idle  = 0;
  document.getElementById('gameInput').value = fw.card.english.slice(0, count);
  renderSlots(fw);
  if (count < fw.answer.length) return;

  document.getElementById('gameInput').value = '';
  window.speechSynthesis?.cancel();
  speak(fw.card.english, 'en-US', 0.8);
  G.spawnTimer = -900;
  handleCorrect(fw, Math.max(2, 10 - fw.hints * 2));
}

function giveHint() {
  const fw = guidedWord();
  if (!fw || G.paused) return;
  fw.hints++;
  setGuidedProgress(fw, fw.typed + 1);
}

function replayGuided() {
  const fw = guidedWord();
  if (!fw || G.paused) return;
  window.speechSynthesis?.cancel();
  speak(fw.card.english, 'en-US', 0.7);
}

// Never auto-reveals the last letter, so the learner always finishes the word.
function updateGuided(dt) {
  const fw = guidedWord();
  if (!fw) return;
  fw.idle += dt;
  if (fw.idle >= AUTO_HINT_SEC && fw.typed < fw.answer.length - 1) giveHint();
}

/* ================================================================
   HUD RENDERS
   ================================================================ */

function renderLives() {
  const el = document.getElementById('livesEl');
  if (G.mode === 'learn')      { el.textContent = '📚'; return; }
  if (G.mc.lives === Infinity) { el.textContent = '∞'; return; }
  const alive = Math.max(0, G.lives);
  const lost  = Math.max(0, G.maxLives - alive);
  el.textContent = '❤️'.repeat(alive) + '🖤'.repeat(lost);
}

function renderScore() {
  const v = G.mode === 'learn' ? G.learnCount : G.score;
  document.getElementById('scoreEl').textContent = v.toLocaleString();
}

function renderCombo() {
  const wrap = document.getElementById('comboWrap');
  const val  = document.getElementById('comboVal');

  if (G.combo < 3) { wrap.style.display = 'none'; return; }

  wrap.style.display = '';
  wrap.className = 'combo-wrap';
  if (G.combo >= 12) wrap.classList.add('combo-fire');

  const level = getComboLevel();
  val.textContent = level.label || `×${level.mult}`;
}

function renderAcc() {
  const el    = document.getElementById('accEl');
  const total = G.correct + G.misses;
  el.textContent = total > 0
    ? Math.round((G.correct / total) * 100) + '%'
    : '—';
}

function getMultiplier() {
  return getComboLevel().mult;
}

function getComboLevel() {
  let lvl = COMBO_LEVELS[0];
  for (const l of COMBO_LEVELS) {
    if (G.combo >= l.min) lvl = l;
  }
  return lvl;
}

/* ================================================================
   FLOATING SCORE TEXT
   ================================================================ */

function spawnFloat(x, y, text) {
  const el = document.createElement('div');
  el.className = 'float-score';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

/* ================================================================
   PAUSE
   ================================================================ */

function togglePause() {
  if (G.over) return;
  G.paused = !G.paused;
  if (G.paused) window.speechSynthesis?.pause();
  else window.speechSynthesis?.resume();
  document.getElementById('pauseOverlay').classList.toggle('hidden', !G.paused);
  document.getElementById('pauseBtn').textContent = G.paused ? '▶' : '⏸';
  if (!G.paused && G.mode !== 'learn') document.getElementById('gameInput').focus();
}

/* ================================================================
   END GAME
   ================================================================ */

function endGame(completed) {
  G.over    = true;
  G.running = false;

  const total = G.correct + G.misses;
  const acc   = total > 0 ? Math.round((G.correct / total) * 100) + '%' : '—';
  const secs  = Math.round(G.elapsed);

  // Save high score
  const isNew = saveHs(G.mode, G.diff, G.score);
  const prev  = getHs(G.mode, G.diff);

  // Populate game over screen
  document.getElementById('oScore').textContent   = G.score.toLocaleString();
  document.getElementById('oHigh').textContent    = Math.max(G.score, prev).toLocaleString();
  document.getElementById('oCorrect').textContent = G.correct;
  document.getElementById('oCombo').textContent   = G.maxCombo;
  document.getElementById('oAcc').textContent     = acc;
  document.getElementById('oTime').textContent    = secs + 's';

  document.getElementById('overIcon').textContent  = completed ? '🎉' : G.lives <= 0 ? '💀' : '⏹️';
  document.getElementById('overTitle').textContent = completed ? 'Hoàn thành!' : G.lives <= 0 ? 'Game Over!' : 'Kết thúc';

  document.getElementById('newRecord').classList.toggle('hidden', !isNew);

  setTimeout(() => showScreen('overScreen'), 500);
}

/* ================================================================
   NAVIGATION
   ================================================================ */

function restartGame() {
  stopGame();
  window.speechSynthesis?.cancel();
  document.querySelectorAll('.fw').forEach(el => el.remove());
  startGame();
}

function exitToMenu() {
  stopGame();
  window.speechSynthesis?.cancel();
  document.querySelectorAll('.fw').forEach(el => el.remove());
  showScreen('startScreen');
  renderHighScores();
}

/* ================================================================
   HIGH SCORE STORAGE
   ================================================================ */

function loadHs() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
  catch { return {}; }
}

function saveHs(mode, diff, score) {
  const hs  = loadHs();
  const key = `${mode}_${diff}`;
  if (!hs[key] || score > hs[key]) {
    hs[key] = score;
    try { localStorage.setItem(LS_KEY, JSON.stringify(hs)); } catch {}
    return true;
  }
  return false;
}

function getHs(mode, diff) {
  return loadHs()[`${mode}_${diff}`] || 0;
}

/* ================================================================
   DAILY CHALLENGE
   ================================================================ */

function dailyPool(pool, n) {
  const d    = new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const rng  = mulberry32(seed);
  const arr  = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(n, arr.length));
}

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ================================================================
   UTILITIES
   ================================================================ */

// Normalize answer: lowercase, strip hyphens/spaces/parens
function norm(s) {
  return (s || '').toLowerCase().replace(/[-\s().]/g, '').trim();
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escH(s) {
  return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ================================================================
   KEYBOARD SHORTCUTS
   ================================================================ */

document.addEventListener('keydown', e => {
  // P or Escape = pause (only in game screen)
  if (document.getElementById('gameScreen').classList.contains('hidden')) return;
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
    togglePause();
  }
});

// Also handle Escape even when input is focused
document.getElementById('gameInput')?.addEventListener('keydown', e => {
  if (e.key === 'Escape') togglePause();
});

/* The on-screen keyboard covers fixed elements on iOS, so follow the visible area */
window.visualViewport?.addEventListener('resize', () => {
  const screen = document.getElementById('gameScreen');
  screen.style.height = window.visualViewport.height + 'px';
  screen.style.bottom = 'auto';
  window.scrollTo(0, 0);
});

/* Re-focus input whenever user clicks/taps field area */
document.addEventListener('click', e => {
  if (document.getElementById('gameScreen').classList.contains('hidden')) return;
  if (G && !G.paused && !G.over) {
    document.getElementById('gameInput').focus();
  }
});

/* ================================================================
   FALLBACK WORD LIST (when data.json not available)
   ================================================================ */

const FALLBACK = [
  { id: 2001, category: 'Quality Control',      english: 'Inspection',     vietnamese: 'Kiểm tra',              level: 'Basic', tags: [] },
  { id: 2002, category: 'Quality Control',      english: 'Defect',         vietnamese: 'Khuyết tật',            level: 'Basic', tags: [] },
  { id: 2003, category: 'Quality Control',      english: 'Calibration',    vietnamese: 'Hiệu chuẩn',           level: 'Basic', tags: [] },
  { id: 2004, category: 'Quality Control',      english: 'Tolerance',      vietnamese: 'Dung sai',              level: 'Basic', tags: [] },
  { id: 2005, category: 'Quality Control',      english: 'Rework',         vietnamese: 'Gia công lại',          level: 'Basic', tags: [] },
  { id: 2006, category: 'Quality Control',      english: 'Scrap',          vietnamese: 'Phế phẩm',             level: 'Basic', tags: [] },
  { id: 2007, category: 'Quality Control',      english: 'Specification',  vietnamese: 'Thông số kỹ thuật',    level: 'Basic', tags: [] },
  { id: 2008, category: 'Quality Control',      english: 'Traceability',   vietnamese: 'Truy xuất nguồn gốc', level: 'Intermediate', tags: [] },
  { id: 2009, category: 'Mechanical Parts',     english: 'Bolt',           vietnamese: 'Bu lông',               level: 'Basic', tags: [] },
  { id: 2010, category: 'Mechanical Parts',     english: 'Bearing',        vietnamese: 'Vòng bi',               level: 'Basic', tags: [] },
  { id: 2011, category: 'Mechanical Parts',     english: 'Shaft',          vietnamese: 'Trục',                  level: 'Basic', tags: [] },
  { id: 2012, category: 'Mechanical Parts',     english: 'Gear',           vietnamese: 'Bánh răng',             level: 'Basic', tags: [] },
  { id: 2013, category: 'Mechanical Parts',     english: 'Bracket',        vietnamese: 'Giá đỡ',               level: 'Basic', tags: [] },
  { id: 2014, category: 'Mechanical Parts',     english: 'Gasket',         vietnamese: 'Gioăng',               level: 'Basic', tags: [] },
  { id: 2015, category: 'Mechanical Parts',     english: 'Bushing',        vietnamese: 'Bạc lót',              level: 'Intermediate', tags: [] },
  { id: 2016, category: 'Mechanical Parts',     english: 'Hardness',       vietnamese: 'Độ cứng',              level: 'Intermediate', tags: [] },
  { id: 2017, category: 'Production',           english: 'Downtime',       vietnamese: 'Dừng máy',             level: 'Basic', tags: [] },
  { id: 2018, category: 'Production',           english: 'Changeover',     vietnamese: 'Chuyển đổi',           level: 'Intermediate', tags: [] },
  { id: 2019, category: 'Production',           english: 'Throughput',     vietnamese: 'Sản lượng',            level: 'Intermediate', tags: [] },
  { id: 2020, category: 'Audit',                english: 'Auditor',        vietnamese: 'Chuyên viên đánh giá', level: 'Basic', tags: [] },
  { id: 2021, category: 'Audit',                english: 'Auditee',        vietnamese: 'Bên được đánh giá',    level: 'Basic', tags: [] },
  { id: 2022, category: 'Audit',                english: 'Observation',    vietnamese: 'Quan sát',             level: 'Basic', tags: [] },
  { id: 2023, category: 'Audit',                english: 'Evidence',       vietnamese: 'Bằng chứng',           level: 'Basic', tags: [] },
  { id: 2024, category: 'Kaizen',               english: 'Kanban',         vietnamese: 'Thẻ Kanban',           level: 'Basic', tags: [] },
  { id: 2025, category: 'Logistics',            english: 'Incoterms',      vietnamese: 'Điều kiện thương mại', level: 'Advanced', tags: [] },
  { id: 2026, category: 'Meeting English',      english: 'Agenda',         vietnamese: 'Chương trình họp',     level: 'Basic', tags: [] },
  { id: 2027, category: 'Meeting English',      english: 'Consensus',      vietnamese: 'Đồng thuận',           level: 'Intermediate', tags: [] },
  { id: 2028, category: 'QCC',                  english: 'Brainstorming',  vietnamese: 'Động não',             level: 'Basic', tags: [] },
];

/* ================================================================
   INIT
   ================================================================ */

document.addEventListener('DOMContentLoaded', async () => {
  await loadWords();
  showScreen('startScreen');
  renderHighScores();
  selectMode('survival');
  selectDiff('easy');
});
