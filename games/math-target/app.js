import { generateQuestion, generateTargets } from './questions.js';
import { sound } from './audio.js';

const STORAGE_BEST_KEY = 'math_target_best_v1';
const PREVIEW_LIMIT_MS = 1500;
const DEFAULT_QUESTION_LIMIT_MS = 1500;
const MAX_LIVES = 3;

const MODE = {
  TITLE: 'title',
  PREVIEW: 'preview',
  PLAYING: 'playing',
  LOCKED: 'locked',
  PAUSED: 'paused',
  FINISH: 'finish',
};

const stageEl = document.getElementById('stage');
const gameControlsEl = document.getElementById('gameControls');
const btnPause = document.getElementById('btnPause');
const btnExit = document.getElementById('btnExit');
const bestScoreEl = document.getElementById('bestScoreValue');
const btnMute = document.getElementById('btnMute');

const timerFillEl = document.getElementById('timerFill');
const timerTextEl = document.getElementById('timerText');
const livesDisplayEl = document.getElementById('livesDisplay');
const levelBadgeEl = document.getElementById('levelBadge');
const pointsDisplayEl = document.getElementById('pointsDisplay');
const scoreDisplayEl = document.getElementById('scoreDisplay');
const comboDisplayEl = document.getElementById('comboDisplay');
const questionTextEl = document.getElementById('questionText');
const feedbackLineEl = document.getElementById('feedbackLine');
const targetsArenaEl = document.getElementById('targetsArena');
const comboFxLayerEl = document.getElementById('comboFxLayer');
const comboSplashWrapEl = document.getElementById('comboSplashWrap');
const comboBonusTextEl = document.getElementById('comboBonusText');
const comboSplashEl = document.getElementById('comboSplash');

const startOverlay = document.getElementById('startOverlay');
const pauseOverlay = document.getElementById('pauseOverlay');
const resultOverlay = document.getElementById('resultOverlay');
const btnStart = document.getElementById('btnStart');
const btnResume = document.getElementById('btnResume');
const btnPauseExit = document.getElementById('btnPauseExit');
const btnRetry = document.getElementById('btnRetry');
const btnBackToTitle = document.getElementById('btnBackToTitle');

const modeButtons = Array.from(document.querySelectorAll('#modeSelector .chip-btn'));
const levelButtons = Array.from(document.querySelectorAll('#levelSelector .chip-btn'));
const timeLimitButtons = Array.from(document.querySelectorAll('#timeLimitSelector .chip-btn'));

const resultBadgeEl = document.getElementById('resultBadge');
const resultTitleEl = document.getElementById('resultTitle');
const resultSubtitleEl = document.getElementById('resultSubtitle');
const newBestPillEl = document.getElementById('newBestPill');
const statScoreEl = document.getElementById('statScore');
const statClearedEl = document.getElementById('statCleared');
const statMaxComboEl = document.getElementById('statMaxCombo');
const statAvgMsEl = document.getElementById('statAvgMs');
const statLevelEl = document.getElementById('statLevel');

const state = {
  mode: MODE.TITLE,
  mathMode: 'add',
  levelMode: 'seq',
  questionLimitMs: DEFAULT_QUESTION_LIMIT_MS,
  lives: MAX_LIVES,
  score: 0,
  cleared: 0,
  combo: 0,
  maxCombo: 0,
  totalReactionMs: 0,
  currentLevel: 1,
  targetCount: 3,
  currentQuestion: null,
  currentTargets: [],
  questionStartTime: 0,
  previewRemainingMs: PREVIEW_LIMIT_MS,
  lastCountdownNum: 0,
  remainingMs: DEFAULT_QUESTION_LIMIT_MS,
  pausedFromMode: null,
  lastFrameTime: 0,
};

function loadBestScores() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_BEST_KEY) || '{}');
  } catch {
    return {};
  }
}

function getBestKey() {
  return `${state.mathMode}:${state.levelMode}:${state.questionLimitMs}`;
}

function getBestScore() {
  return Number(loadBestScores()[getBestKey()] || 0);
}

function saveBestScore(score) {
  const scores = loadBestScores();
  const key = getBestKey();
  if (score > Number(scores[key] || 0)) {
    scores[key] = score;
    localStorage.setItem(STORAGE_BEST_KEY, JSON.stringify(scores));
    return true;
  }
  return false;
}

function updateBestHeader() {
  bestScoreEl.textContent = getBestScore().toLocaleString();
}

function updateMuteIcon() {
  btnMute.textContent = sound.muted ? '🔇' : '🔊';
}

function syncControlsVisibility() {
  const inRun =
    state.mode === MODE.PREVIEW ||
    state.mode === MODE.PLAYING ||
    state.mode === MODE.LOCKED ||
    state.mode === MODE.PAUSED;
  gameControlsEl.classList.toggle('hidden', !inRun);
}

function computeLevelAndCount() {
  if (state.levelMode === '3') return { level: 1, count: 3 };
  if (state.levelMode === '5') return { level: 2, count: 5 };
  if (state.maxCombo >= 60) return { level: 3, count: 7 };
  if (state.maxCombo >= 30) return { level: 2, count: 5 };
  return { level: 1, count: 3 };
}

const COMBO_TIERS = [
  { grad: 'linear-gradient(135deg, #bae6fd 0%, #38bdf8 50%, #0284c7 100%)', solid: '#38bdf8', glow: 'rgba(56, 189, 248, 0.9)' },   // 0-4: Cool sky blue
  { grad: 'linear-gradient(135deg, #a5f3fc 0%, #22d3ee 50%, #0891b2 100%)', solid: '#22d3ee', glow: 'rgba(34, 211, 238, 0.9)' },   // 5-9: Cyan
  { grad: 'linear-gradient(135deg, #99f6e4 0%, #2dd4bf 50%, #0d9488 100%)', solid: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.9)' },   // 10-14: Teal
  { grad: 'linear-gradient(135deg, #a7f3d0 0%, #34d399 50%, #10b981 100%)', solid: '#34d399', glow: 'rgba(52, 211, 153, 0.9)' },   // 15-19: Emerald
  { grad: 'linear-gradient(135deg, #d9f99d 0%, #a3e635 50%, #65a30d 100%)', solid: '#a3e635', glow: 'rgba(163, 230, 53, 0.9)' },   // 20-24: Lime
  { grad: 'linear-gradient(135deg, #fef08a 0%, #fde047 50%, #eab308 100%)', solid: '#fde047', glow: 'rgba(253, 224, 71, 0.9)' },   // 25-29: Yellow
  { grad: 'linear-gradient(135deg, #fde68a 0%, #fbbf24 50%, #d97706 100%)', solid: '#fbbf24', glow: 'rgba(251, 191, 36, 0.9)' },   // 30-34: Amber
  { grad: 'linear-gradient(135deg, #fed7aa 0%, #fb923c 50%, #ea580c 100%)', solid: '#fb923c', glow: 'rgba(251, 146, 60, 0.9)' },   // 35-39: Orange
  { grad: 'linear-gradient(135deg, #fecaca 0%, #f97316 45%, #ef4444 100%)', solid: '#f97316', glow: 'rgba(249, 115, 22, 0.92)' },  // 40-44: Coral-Red
  { grad: 'linear-gradient(135deg, #fecdd3 0%, #fb7185 45%, #e11d48 100%)', solid: '#fb7185', glow: 'rgba(244, 63, 94, 0.95)' },   // 45-49: Crimson-Rose
];

function getComboStyle(combo) {
  if (combo >= 60) {
    return {
      grad: 'linear-gradient(90deg, #f43f5e, #fb923c, #fde047, #34d399, #22d3ee, #818cf8, #ec4899, #f43f5e)',
      solid: '#fde047',
      glow: 'rgba(253, 224, 71, 0.95)',
      isRainbow: true,
    };
  }
  if (combo >= 30) {
    return {
      grad: 'linear-gradient(135deg, #fffbeb 0%, #fde047 35%, #f59e0b 70%, #b45309 100%)',
      solid: '#fde047',
      glow: 'rgba(253, 224, 71, 0.98)',
      isRainbow: false,
    };
  }
  const tierIdx = Math.min(COMBO_TIERS.length - 1, Math.floor(Math.max(0, combo) / 3));
  return { ...COMBO_TIERS[tierIdx], isRainbow: false };
}

function getClearGoal() {
  if (state.questionLimitMs === 2000) return 10; // EASY
  if (state.questionLimitMs === 1500) return 20; // NORMAL
  return null; // HARD (endless)
}

function renderHud() {
  livesDisplayEl.textContent =
    '❤️'.repeat(Math.max(0, state.lives)) +
    '🤍'.repeat(Math.max(0, MAX_LIVES - state.lives));
  levelBadgeEl.textContent = `Lv.${state.currentLevel} · 🎯 ${state.targetCount}的`;
  const goal = getClearGoal();
  pointsDisplayEl.textContent = `⭐ ${state.score.toLocaleString()}`;
  scoreDisplayEl.textContent = goal ? `✅ ${state.cleared}/${goal}問` : `✅ ${state.cleared}問`;
  comboDisplayEl.textContent = state.combo >= 2 ? `🔥 ${state.combo} combo !` : `🔥 ${state.combo}`;
  const style = getComboStyle(state.combo);
  comboDisplayEl.classList.toggle('rainbow', style.isRainbow);
  comboDisplayEl.style.color = state.combo >= 2 && !style.isRainbow ? style.solid : '';
}

function renderTimer() {
  if (state.mode === MODE.PREVIEW) {
    const ratio = Math.max(0, Math.min(1, state.previewRemainingMs / PREVIEW_LIMIT_MS));
    timerFillEl.style.width = `${ratio * 100}%`;
    timerFillEl.classList.remove('warn', 'danger');
    timerTextEl.textContent = `👀 選択肢をチェック！ (${(Math.max(0, state.previewRemainingMs) / 1000).toFixed(2)}s)`;
    return;
  }
  const ratio = Math.max(0, Math.min(1, state.remainingMs / state.questionLimitMs));
  timerFillEl.style.width = `${ratio * 100}%`;
  timerFillEl.classList.toggle('warn', ratio <= 0.5 && ratio > 0.25);
  timerFillEl.classList.toggle('danger', ratio <= 0.25);
  timerTextEl.textContent = `⏱️ ${(Math.max(0, state.remainingMs) / 1000).toFixed(2)}s`;
}

function renderTargets(isPreview = false) {
  targetsArenaEl.innerHTML = '';
  state.currentTargets.forEach((value, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isPreview ? 'target-btn preview' : 'target-btn';
    btn.dataset.value = String(value);
    btn.textContent = String(value);

    const hint = document.createElement('span');
    hint.className = 'target-key-hint';
    hint.textContent = String(idx + 1);
    btn.appendChild(hint);

    btn.addEventListener('click', (e) => handleTargetChoice(value, btn, e));
    targetsArenaEl.appendChild(btn);
  });
}

function renderPreviewCountdown() {
  const num = Math.max(1, Math.min(3, Math.ceil(state.previewRemainingMs / 500)));
  if (num !== state.lastCountdownNum) {
    state.lastCountdownNum = num;
    sound.playTick();
  }
  questionTextEl.className = 'question-text countdown';
  questionTextEl.textContent = String(num);
}

function beginQuestionPhase() {
  state.mode = MODE.PLAYING;
  state.remainingMs = state.questionLimitMs;
  state.lastFrameTime = performance.now();
  questionTextEl.className = 'question-text';
  questionTextEl.textContent = state.currentQuestion.prompt;
  targetsArenaEl.querySelectorAll('.target-btn').forEach((b) => b.classList.remove('preview'));
  renderTimer();
}

function nextQuestion() {
  const prevLevel = state.currentLevel;
  const next = computeLevelAndCount();
  state.currentLevel = next.level;
  state.targetCount = next.count;

  if (state.currentLevel > prevLevel && state.cleared > 0) {
    sound.playLevelUp();
    feedbackLineEl.className = 'feedback-line';
    feedbackLineEl.textContent = `🎉 LEVEL UP! 🎯 ${state.targetCount}的！`;
  }

  state.currentQuestion = generateQuestion(state.mathMode);
  state.currentTargets = generateTargets(
    state.currentQuestion.answer,
    state.targetCount,
    state.currentQuestion.mode
  );
  state.previewRemainingMs = PREVIEW_LIMIT_MS;
  state.lastCountdownNum = 0;
  state.remainingMs = state.questionLimitMs;
  state.lastFrameTime = performance.now();
  state.mode = MODE.PREVIEW;

  renderHud();
  renderTargets(true);
  renderPreviewCountdown();
  renderTimer();
}

function triggerComboSplash(combo, multiplier, earnedPoints) {
  const style = getComboStyle(combo);
  const multLabel = multiplier.toFixed(1).replace(/\.0$/, '');
  comboBonusTextEl.textContent = `×${multLabel} (+${earnedPoints}pts)`;
  comboBonusTextEl.style.setProperty('--combo-glow', style.glow);

  comboSplashEl.textContent = `${combo} combo !`;
  comboSplashEl.style.setProperty('--combo-grad', style.grad);
  comboSplashEl.style.setProperty('--combo-glow', style.glow);
  comboSplashEl.classList.toggle('rainbow', style.isRainbow);

  comboSplashWrapEl.classList.remove('hidden');
  comboSplashWrapEl.style.animation = 'none';
  void comboSplashWrapEl.offsetWidth;
  comboSplashWrapEl.style.animation = '';

  const ring = document.createElement('div');
  ring.className = 'combo-ring';
  comboFxLayerEl.appendChild(ring);
  setTimeout(() => ring.remove(), 700);

  const colors = ['#fde047', '#fb923c', '#f43f5e', '#22d3ee', '#34d399', '#c084fc'];
  const sparkCount = Math.min(34, 16 + combo * 2);
  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement('div');
    spark.className = 'combo-spark';
    const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
    const dist = 120 + Math.random() * 240;
    spark.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    spark.style.setProperty('--size', `${10 + Math.round(Math.random() * 12)}px`);
    spark.style.setProperty('--color', colors[i % colors.length]);
    comboFxLayerEl.appendChild(spark);
    setTimeout(() => spark.remove(), 720);
  }
}

function addBulletHole(btnEl, clickEvent) {
  if (!btnEl) return;
  const hole = document.createElement('span');
  hole.className = 'bullet-hole';

  if (clickEvent && clickEvent.clientX && clickEvent.clientY) {
    const rect = btnEl.getBoundingClientRect();
    const xPct = Math.max(18, Math.min(82, ((clickEvent.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(18, Math.min(82, ((clickEvent.clientY - rect.top) / rect.height) * 100));
    hole.style.left = `${xPct}%`;
    hole.style.top = `${yPct}%`;
  } else {
    const angle = Math.random() * Math.PI * 2;
    const radius = 16 + Math.random() * 18;
    hole.style.left = `${50 + Math.cos(angle) * radius}%`;
    hole.style.top = `${50 + Math.sin(angle) * radius}%`;
  }

  btnEl.appendChild(hole);
}

function handleTargetChoice(chosenValue, btnEl, clickEvent = null) {
  if (state.mode !== MODE.PLAYING) return;
  state.mode = MODE.LOCKED;

  const reactionMs = Math.max(1, Math.round(state.questionLimitMs - state.remainingMs));
  const correct = state.currentQuestion.answer;

  if (chosenValue === correct) {
    state.cleared += 1;
    state.combo += 1;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;
    state.totalReactionMs += reactionMs;
    const speedBonus = Math.round((Math.max(0, state.remainingMs) / state.questionLimitMs) * 50);
    const comboMultiplier = 1 + Math.floor(state.combo / 3) * 0.5;
    const earnedPoints = Math.round((100 + speedBonus) * comboMultiplier);
    state.score += earnedPoints;
    sound.playHit(state.combo);

    if (btnEl) {
      btnEl.classList.add('hit');
      addBulletHole(btnEl, clickEvent);
    }
    if (state.combo >= 2) {
      const style = getComboStyle(state.combo);
      feedbackLineEl.className = style.isRainbow ? 'feedback-line combo rainbow' : 'feedback-line combo';
      feedbackLineEl.style.color = style.isRainbow ? '' : style.solid;
      feedbackLineEl.textContent = `🔥 ${state.combo} combo ! (${reactionMs}ms)`;
      triggerComboSplash(state.combo, comboMultiplier, earnedPoints);
    } else {
      feedbackLineEl.className = 'feedback-line';
      feedbackLineEl.style.color = '';
      feedbackLineEl.textContent = `🎯 ナイス！ (${reactionMs}ms)`;
    }
    renderHud();

    const goal = getClearGoal();
    const isClear = goal !== null && state.cleared >= goal;

    setTimeout(() => {
      if (state.mode !== MODE.LOCKED) return;
      if (isClear) {
        finishGame(true);
      } else {
        nextQuestion();
      }
    }, 160);
  } else {
    handleMistake(btnEl, `❌ ミス！ 正解は ${correct}`);
  }
}

function handleMistake(wrongBtn, message) {
  state.lives -= 1;
  state.combo = 0;
  sound.playMiss();

  if (wrongBtn) wrongBtn.classList.add('miss');
  const buttons = targetsArenaEl.querySelectorAll('.target-btn');
  buttons.forEach((b) => {
    if (Number(b.dataset.value) === state.currentQuestion.answer) {
      b.classList.add('correct-reveal');
    }
  });

  stageEl.classList.remove('shake');
  void stageEl.offsetWidth;
  stageEl.classList.add('shake');

  feedbackLineEl.className = 'feedback-line miss';
  feedbackLineEl.textContent = message;
  renderHud();

  setTimeout(() => {
    if (state.mode !== MODE.LOCKED) return;
    if (state.lives <= 0) {
      finishGame();
    } else {
      nextQuestion();
    }
  }, 360);
}

function startGame() {
  state.lives = MAX_LIVES;
  state.score = 0;
  state.cleared = 0;
  state.combo = 0;
  state.maxCombo = 0;
  state.totalReactionMs = 0;
  const init = computeLevelAndCount();
  state.currentLevel = init.level;
  state.targetCount = init.count;
  feedbackLineEl.textContent = '';
  comboSplashWrapEl.classList.add('hidden');

  startOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  sound.ensureContext();
  nextQuestion();
  syncControlsVisibility();
}

function pauseGame() {
  if (state.mode !== MODE.PLAYING && state.mode !== MODE.PREVIEW) return;
  state.pausedFromMode = state.mode;
  state.mode = MODE.PAUSED;
  pauseOverlay.classList.remove('hidden');
  syncControlsVisibility();
}

function resumeGame() {
  if (state.mode !== MODE.PAUSED) return;
  state.mode = state.pausedFromMode || MODE.PLAYING;
  state.pausedFromMode = null;
  state.lastFrameTime = performance.now();
  pauseOverlay.classList.add('hidden');
  syncControlsVisibility();
}

function showTitle() {
  state.mode = MODE.TITLE;
  pauseOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  syncControlsVisibility();
  updateBestHeader();
}

function getDifficultyLabel() {
  if (state.questionLimitMs === 2000) return 'EASY (10問)';
  if (state.questionLimitMs === 1500) return 'NORMAL (20問)';
  return 'HARD (∞)';
}

function finishGame(isClear = false) {
  state.mode = MODE.FINISH;
  pauseOverlay.classList.add('hidden');
  syncControlsVisibility();

  const isNewBest = state.score > 0 && saveBestScore(state.score);
  updateBestHeader();
  if (isClear) {
    sound.playGameClear();
  } else {
    sound.playGameOver(isNewBest);
  }

  resultBadgeEl.textContent = isClear ? '🏆 CLEAR' : 'RESULT';
  resultTitleEl.classList.toggle('clear-hero', isClear);
  if (isClear) {
    resultTitleEl.textContent = 'GAME CLEAR';
    resultSubtitleEl.textContent = getDifficultyLabel();
    resultSubtitleEl.classList.remove('hidden');
  } else {
    resultTitleEl.textContent = `🎯 ${state.cleared}問`;
    resultSubtitleEl.textContent = getDifficultyLabel();
    resultSubtitleEl.classList.remove('hidden');
  }
  newBestPillEl.classList.toggle('hidden', !isNewBest);
  statScoreEl.textContent = `⭐ ${state.score.toLocaleString()}`;
  statClearedEl.textContent = String(state.cleared);
  statMaxComboEl.textContent = String(state.maxCombo);
  statAvgMsEl.textContent =
    state.cleared > 0 ? `${Math.round(state.totalReactionMs / state.cleared)}ms` : '-';
  statLevelEl.textContent = `Lv.${state.currentLevel} (${state.targetCount}的)`;

  resultOverlay.classList.remove('hidden');
}

function tick(now) {
  const dt = state.lastFrameTime ? now - state.lastFrameTime : 0;
  state.lastFrameTime = now;

  if (state.mode === MODE.PREVIEW) {
    state.previewRemainingMs -= dt;
    if (state.previewRemainingMs <= 0) {
      beginQuestionPhase();
    } else {
      renderPreviewCountdown();
      renderTimer();
    }
  } else if (state.mode === MODE.PLAYING) {
    state.remainingMs -= dt;
    if (state.remainingMs <= 0) {
      state.remainingMs = 0;
      renderTimer();
      state.mode = MODE.LOCKED;
      handleMistake(null, `⏱️ 時間切れ！ 正解は ${state.currentQuestion.answer}`);
    } else {
      renderTimer();
    }
  }

  requestAnimationFrame(tick);
}

window.addEventListener('keydown', (e) => {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;

  if (state.mode === MODE.TITLE) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startGame();
    }
    return;
  }

  if (state.mode === MODE.PAUSED) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      resumeGame();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      showTitle();
    }
    return;
  }

  if (state.mode === MODE.FINISH) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startGame();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      showTitle();
    }
    return;
  }

  if (state.mode === MODE.PREVIEW) {
    if (e.key === 'Escape') {
      e.preventDefault();
      pauseGame();
    }
    return;
  }

  if (state.mode === MODE.PLAYING) {
    if (e.key === 'Escape') {
      e.preventDefault();
      pauseGame();
      return;
    }
    if (/^[1-7]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      const btn = targetsArenaEl.children[idx];
      if (btn) {
        handleTargetChoice(Number(btn.dataset.value), btn);
      }
    }
  }
});

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    modeButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.mathMode = btn.dataset.mode;
    updateBestHeader();
  });
});

levelButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    levelButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.levelMode = btn.dataset.level;
    updateBestHeader();
  });
});

timeLimitButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    timeLimitButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.questionLimitMs = Number(btn.dataset.limit) || DEFAULT_QUESTION_LIMIT_MS;
    updateBestHeader();
  });
});

btnMute.addEventListener('click', () => {
  sound.toggleMute();
  updateMuteIcon();
});

btnStart.addEventListener('click', startGame);
btnRetry.addEventListener('click', startGame);
btnBackToTitle.addEventListener('click', showTitle);
btnPause.addEventListener('click', pauseGame);
btnExit.addEventListener('click', showTitle);
btnResume.addEventListener('click', resumeGame);
btnPauseExit.addEventListener('click', showTitle);

updateMuteIcon();
updateBestHeader();
renderHud();
requestAnimationFrame(tick);
