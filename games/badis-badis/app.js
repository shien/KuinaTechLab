import { sound } from './audio.js';

const LOGICAL_W = 1280;
const LOGICAL_H = 720;
const SEEK_TIME_SEC = 15;
const WRONG_PENALTY_PTS = 30;
const WRONG_PENALTY_SEC = 2.0;
const HIT_RADIUS = 44;

const STAGES = [
  { id: 'coral', name: '🪸 浅いサンゴの海', src: 'images/coral.jpg' },
  { id: 'ruins', name: '🏛️ 海中の廃墟', src: 'images/ruins.jpg' },
  { id: 'deepsea', name: '🌌 深海', src: 'images/deepsea.jpg' },
  { id: 'tokyo', name: '🗼 沈んだ東京', src: 'images/tokyo.jpg' },
  { id: 'classroom', name: '🏫 沈んだ学校の教室', src: 'images/classroom.jpg' },
];

// 5 Personalities (names & points only — no behavioral explanations shown on screen)
const PERSONALITIES = [
  { id: 'nonki', name: 'のんき', points: 100 },
  { id: 'bikubiku', name: 'びくびく', points: 180 },
  { id: 'okubyo', name: '臆病', points: 260 },
  { id: 'kimagure', name: 'きまぐれ', points: 340 },
  { id: 'otenba', name: 'おてんば', points: 450 },
];

const PHASE = {
  TITLE: 'title',
  HIDE: 'hide',
  HANDOFF: 'handoff',
  SEEK: 'seek',
  REVEAL: 'reveal',
  RESULT: 'result',
};

const canvasFrame = document.getElementById('canvasFrame');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Offscreen background canvas for real-time pixel color sampling
const bgCanvas = document.createElement('canvas');
bgCanvas.width = LOGICAL_W;
bgCanvas.height = LOGICAL_H;
const bgCtx = bgCanvas.getContext('2d', { willReadFrequently: true });

const p1PillEl = document.getElementById('p1Pill');
const p2PillEl = document.getElementById('p2Pill');
const p1ScoreEl = document.getElementById('p1Score');
const p2ScoreEl = document.getElementById('p2Score');
const btnMute = document.getElementById('btnMute');

const hudStripEl = document.getElementById('hudStrip');
const roundBadgeEl = document.getElementById('roundBadge');
const roleBadgeEl = document.getElementById('roleBadge');
const stageBadgeEl = document.getElementById('stageBadge');
const personalityBadgeEl = document.getElementById('personalityBadge');
const basePointsBadgeEl = document.getElementById('basePointsBadge');
const timerPillEl = document.getElementById('timerPill');
const btnHidden = document.getElementById('btnHidden');

const titleOverlay = document.getElementById('titleOverlay');
const handoffOverlay = document.getElementById('handoffOverlay');
const roundOverlay = document.getElementById('roundOverlay');

const stageButtons = Array.from(document.querySelectorAll('#stageSelector .chip-btn'));
const btnStart = document.getElementById('btnStart');
const handoffTitleEl = document.getElementById('handoffTitle');
const btnStartSeek = document.getElementById('btnStartSeek');

const roundResultBadgeEl = document.getElementById('roundResultBadge');
const roundResultTitleEl = document.getElementById('roundResultTitle');
const roundResultDescEl = document.getElementById('roundResultDesc');
const statP1TotalEl = document.getElementById('statP1Total');
const statP2TotalEl = document.getElementById('statP2Total');
const statFishInfoEl = document.getElementById('statFishInfo');
const statMissesEl = document.getElementById('statMisses');
const btnNextGame = document.getElementById('btnNextGame');
const btnQuit = document.getElementById('btnQuit');

// Preload all 5 background images
const stageImages = {};
for (const s of STAGES) {
  const img = new Image();
  img.src = s.src;
  stageImages[s.id] = img;
}

const state = {
  phase: PHASE.TITLE,
  selectedStageId: 'random',
  round: 1,
  hider: 1, // 1 or 2
  seeker: 2, // 2 or 1
  scores: { 1: 0, 2: 0 },
  currentStage: STAGES[0],
  currentPersonality: PERSONALITIES[0],
  timeLeft: SEEK_TIME_SEC,
  misses: 0,
  dragging: false,
  lastFrameTime: 0,
  revealTimer: 0,
  foundBySeeker: false,
  fish: {
    x: LOGICAL_W * 0.5,
    y: LOGICAL_H * 0.5,
    vx: 0,
    vy: 0,
    angle: 0,
    facing: 1,
    r: 40,
    g: 130,
    b: 160,
    shiverPhase: 0,
    wanderTimer: 0,
    paused: false,
    fleeCooldown: 0,
  },
  ambientFish: [],
  effects: [], // ripples & floating popups
};

function updateMuteIcon() {
  btnMute.textContent = sound.muted ? '🔇' : '🔊';
}

function resizeCanvas() {
  const rect = canvasFrame.getBoundingClientRect();
  const scale = Math.min(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
  const cssW = Math.max(320, Math.floor(LOGICAL_W * scale));
  const cssH = Math.max(180, Math.floor(LOGICAL_H * scale));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = LOGICAL_W;
  canvas.height = LOGICAL_H;
}

function renderBackgroundToOffscreen() {
  const img = stageImages[state.currentStage.id];
  if (img && img.complete && img.naturalWidth > 0) {
    bgCtx.drawImage(img, 0, 0, LOGICAL_W, LOGICAL_H);
  } else {
    const grad = bgCtx.createLinearGradient(0, 0, 0, LOGICAL_H);
    grad.addColorStop(0, '#0ea5e9');
    grad.addColorStop(1, '#082f49');
    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }
}

function sampleBackgroundColor(x, y) {
  const cx = Math.max(4, Math.min(LOGICAL_W - 5, Math.round(x)));
  const cy = Math.max(4, Math.min(LOGICAL_H - 5, Math.round(y)));
  try {
    const data = bgCtx.getImageData(cx - 2, cy - 2, 5, 5).data;
    let r = 0;
    let g = 0;
    let b = 0;
    const count = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
    }
    return {
      r: Math.round(r / count),
      g: Math.round(g / count),
      b: Math.round(b / count),
    };
  } catch {
    return { r: 40, g: 130, b: 160 };
  }
}

function spawnAmbientFish() {
  state.ambientFish = Array.from({ length: 8 }, (_, i) => {
    const facing = i % 2 === 0 ? 1 : -1;
    return {
      x: Math.random() * LOGICAL_W,
      y: 80 + Math.random() * (LOGICAL_H - 160),
      vx: facing * (28 + Math.random() * 44),
      vy: (Math.random() - 0.5) * 14,
      size: 0.72 + Math.random() * 0.38,
      facing,
      r: 50,
      g: 120,
      b: 150,
      phase: Math.random() * Math.PI * 2,
    };
  });
}

function pickStage() {
  if (state.selectedStageId === 'random') {
    return STAGES[Math.floor(Math.random() * STAGES.length)];
  }
  return STAGES.find((s) => s.id === state.selectedStageId) || STAGES[0];
}

function pickPersonality() {
  return PERSONALITIES[Math.floor(Math.random() * PERSONALITIES.length)];
}

function syncScoreHeader() {
  p1ScoreEl.textContent = String(state.scores[1]);
  p2ScoreEl.textContent = String(state.scores[2]);
  const inRound = state.phase === PHASE.HIDE || state.phase === PHASE.SEEK;
  p1PillEl.classList.toggle('active-hider', inRound && state.hider === 1 && state.phase === PHASE.HIDE);
  p2PillEl.classList.toggle('active-hider', inRound && state.hider === 2 && state.phase === PHASE.HIDE);
  p1PillEl.classList.toggle('active-seeker', inRound && state.seeker === 1 && state.phase === PHASE.SEEK);
  p2PillEl.classList.toggle('active-seeker', inRound && state.seeker === 2 && state.phase === PHASE.SEEK);
}

function syncHud() {
  const showHud = state.phase === PHASE.HIDE || state.phase === PHASE.SEEK || state.phase === PHASE.REVEAL;
  hudStripEl.classList.toggle('hidden', !showHud);
  roundBadgeEl.textContent = `第${state.round}ゲーム`;
  roleBadgeEl.textContent =
    state.phase === PHASE.HIDE
      ? `🙈 P${state.hider} 隠す`
      : `🔍 P${state.seeker} 探す`;
  stageBadgeEl.textContent = state.currentStage.name;
  personalityBadgeEl.textContent = `性格：${state.currentPersonality.name}`;
  basePointsBadgeEl.textContent = `⭐ ${state.currentPersonality.points}pt`;

  btnHidden.classList.toggle('hidden', state.phase !== PHASE.HIDE);
  timerPillEl.classList.toggle('hidden', state.phase !== PHASE.SEEK);
  if (state.phase === PHASE.SEEK) {
    timerPillEl.textContent = `⏱️ ${Math.max(0, state.timeLeft).toFixed(1)}s`;
    timerPillEl.classList.toggle('danger', state.timeLeft <= 4);
  }
  syncScoreHeader();
}

function startRound(isNewSession = false) {
  if (isNewSession) {
    state.round = 1;
    state.scores = { 1: 0, 2: 0 };
    state.hider = 1;
    state.seeker = 2;
  } else {
    state.round += 1;
    state.hider = state.round % 2 === 1 ? 1 : 2;
    state.seeker = state.hider === 1 ? 2 : 1;
  }

  state.currentStage = pickStage();
  state.currentPersonality = pickPersonality();
  state.timeLeft = SEEK_TIME_SEC;
  state.misses = 0;
  state.dragging = false;
  state.effects = [];

  const img = stageImages[state.currentStage.id];
  if (img && !img.complete) {
    img.onload = () => renderBackgroundToOffscreen();
  }
  renderBackgroundToOffscreen();

  state.fish.x = LOGICAL_W * (0.3 + Math.random() * 0.4);
  state.fish.y = LOGICAL_H * (0.3 + Math.random() * 0.4);
  const c = sampleBackgroundColor(state.fish.x, state.fish.y);
  state.fish.r = c.r;
  state.fish.g = c.g;
  state.fish.b = c.b;
  state.fish.vx = 0;
  state.fish.vy = 0;
  state.fish.wanderTimer = 0;
  state.fish.paused = false;
  state.fish.fleeCooldown = 0;

  spawnAmbientFish();

  titleOverlay.classList.add('hidden');
  handoffOverlay.classList.add('hidden');
  roundOverlay.classList.add('hidden');

  state.phase = PHASE.HIDE;
  state.lastFrameTime = performance.now();
  syncHud();
  sound.ensureContext();
}

function confirmHidden() {
  if (state.phase !== PHASE.HIDE) return;
  state.dragging = false;
  state.phase = PHASE.HANDOFF;
  sound.playHideConfirm();
  handoffTitleEl.textContent = `🔍 P${state.seeker} に渡してね！`;
  handoffOverlay.classList.remove('hidden');
  syncHud();
}

function startSeeking() {
  if (state.phase !== PHASE.HANDOFF) return;
  handoffOverlay.classList.add('hidden');
  state.timeLeft = SEEK_TIME_SEC;
  state.phase = PHASE.SEEK;
  state.lastFrameTime = performance.now();
  syncHud();
}

function addEffect(x, y, text, color) {
  state.effects.push({
    x,
    y,
    text,
    color,
    life: 0.9,
    maxLife: 0.9,
  });
}

function finishRound(foundBySeeker) {
  state.foundBySeeker = foundBySeeker;
  state.phase = PHASE.REVEAL;
  state.revealTimer = 0.95;

  const basePts = state.currentPersonality.points;
  let roundMessage = '';

  if (foundBySeeker) {
    const timeBonus = Math.round(state.timeLeft * 12);
    const gained = basePts + timeBonus;
    state.scores[state.seeker] += gained;
    sound.playFound();
    roundMessage = `P${state.seeker} が発見！ +${gained}pt（基礎 ${basePts} + スピード ${timeBonus}）`;
  } else {
    state.scores[state.hider] += basePts;
    sound.playTimeUp();
    roundMessage = `時間切れ！ 隠し通した P${state.hider} に +${basePts}pt！`;
  }

  syncScoreHeader();
  roundResultBadgeEl.textContent = `第${state.round}ゲーム 結果`;
  roundResultTitleEl.textContent = foundBySeeker ? '🎉 みつけた！' : '⏳ タイムアップ！';
  roundResultDescEl.textContent = roundMessage;
  statP1TotalEl.textContent = `${state.scores[1]} pt`;
  statP2TotalEl.textContent = `${state.scores[2]} pt`;
  statFishInfoEl.textContent = `${state.currentPersonality.name} (${basePts}pt)`;
  statMissesEl.textContent = `${state.misses}回`;
}

function getCanvasCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
    y: ((clientY - rect.top) / rect.height) * LOGICAL_H,
  };
}

function clampFishPos() {
  state.fish.x = Math.max(48, Math.min(LOGICAL_W - 48, state.fish.x));
  state.fish.y = Math.max(48, Math.min(LOGICAL_H - 48, state.fish.y));
}

canvas.addEventListener('pointerdown', (e) => {
  const pos = getCanvasCoords(e.clientX, e.clientY);

  if (state.phase === PHASE.HIDE) {
    state.dragging = true;
    state.fish.x = pos.x;
    state.fish.y = pos.y;
    clampFishPos();
    sound.playPlace();
    return;
  }

  if (state.phase === PHASE.SEEK) {
    const dx = pos.x - state.fish.x;
    const dy = pos.y - state.fish.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= HIT_RADIUS) {
      addEffect(state.fish.x, state.fish.y, '🎯 みつけた！', '#34d399');
      finishRound(true);
    } else {
      state.misses += 1;
      state.scores[state.seeker] -= WRONG_PENALTY_PTS;
      state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SEC);
      sound.playWrongTap();
      addEffect(pos.x, pos.y, `-${WRONG_PENALTY_PTS}pt / -${WRONG_PENALTY_SEC}s`, '#fb7185');

      // 臆病な魚は近くのタップ音にも驚いて逃げる
      if (state.currentPersonality.id === 'okubyo' && dist < 240) {
        const len = Math.max(1, dist);
        state.fish.vx = (-dx / len) * 210;
        state.fish.vy = (-dy / len) * 210;
        state.fish.fleeCooldown = 0.65;
      }

      syncHud();
      if (state.timeLeft <= 0) {
        finishRound(false);
      }
    }
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (state.phase === PHASE.HIDE && state.dragging) {
    const pos = getCanvasCoords(e.clientX, e.clientY);
    const prevX = state.fish.x;
    state.fish.x = pos.x;
    state.fish.y = pos.y;
    if (Math.abs(pos.x - prevX) > 1.5) {
      state.fish.facing = pos.x >= prevX ? 1 : -1;
    }
    clampFishPos();
  }
});

window.addEventListener('pointerup', () => {
  state.dragging = false;
});

function updateFishBehavior(dt, now) {
  const f = state.fish;
  const p = state.currentPersonality.id;

  // Ambient fish movement
  for (const af of state.ambientFish) {
    af.x += af.vx * dt;
    af.y += (af.vy + Math.sin(now * 0.002 + af.phase) * 10) * dt;
    if (af.x < -50) af.x = LOGICAL_W + 50;
    if (af.x > LOGICAL_W + 50) af.x = -50;
    if (af.y < 55) af.y = 55;
    if (af.y > LOGICAL_H - 55) af.y = LOGICAL_H - 55;

    const ac = sampleBackgroundColor(af.x, af.y);
    af.r += (ac.r - af.r) * Math.min(1, dt * 3);
    af.g += (ac.g - af.g) * Math.min(1, dt * 3);
    af.b += (ac.b - af.b) * Math.min(1, dt * 3);
  }

  // Personality behaviors (skipped while hider is actively dragging)
  if (!state.dragging) {
    if (p === 'nonki') {
      // ほとんど動かない（ごくわずかな漂いのみ）
      f.x += Math.sin(now * 0.001) * 5 * dt;
      f.y += Math.cos(now * 0.0012) * 4 * dt;
    } else if (p === 'bikubiku') {
      // 止まっているが、一定間隔で震える
      f.shiverPhase += dt;
    } else if (p === 'okubyo') {
      // ほかの魚が近づくと逃げる
      if (f.fleeCooldown > 0) {
        f.fleeCooldown -= dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vx *= 0.94;
        f.vy *= 0.94;
      } else {
        for (const af of state.ambientFish) {
          const dx = f.x - af.x;
          const dy = f.y - af.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135 && dist > 1) {
            f.vx = (dx / dist) * 195;
            f.vy = (dy / dist) * 195;
            f.facing = f.vx >= 0 ? 1 : -1;
            f.fleeCooldown = 0.55;
            break;
          }
        }
      }
    } else if (p === 'kimagure') {
      // ゆっくり移動し、ときどき止まって向きを変える
      f.wanderTimer -= dt;
      if (f.wanderTimer <= 0) {
        f.paused = !f.paused;
        f.wanderTimer = f.paused ? 1.1 + Math.random() * 0.9 : 1.8 + Math.random() * 1.4;
        if (!f.paused) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 38 + Math.random() * 18;
          f.vx = Math.cos(angle) * speed;
          f.vy = Math.sin(angle) * speed;
          f.facing = f.vx >= 0 ? 1 : -1;
        }
      }
      if (!f.paused) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      }
    } else if (p === 'otenba') {
      // 大きく活発に動き回る
      f.wanderTimer -= dt;
      if (f.wanderTimer <= 0) {
        f.wanderTimer = 0.9 + Math.random() * 0.9;
        const angle = Math.random() * Math.PI * 2;
        const speed = 85 + Math.random() * 45;
        f.vx = Math.cos(angle) * speed;
        f.vy = Math.sin(angle) * speed;
        f.facing = f.vx >= 0 ? 1 : -1;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }

    // Bounce cleanly inside stage margins
    if (f.x < 56) { f.x = 56; f.vx = Math.abs(f.vx); f.facing = 1; }
    if (f.x > LOGICAL_W - 56) { f.x = LOGICAL_W - 56; f.vx = -Math.abs(f.vx); f.facing = -1; }
    if (f.y < 56) { f.y = 56; f.vy = Math.abs(f.vy); }
    if (f.y > LOGICAL_H - 56) { f.y = LOGICAL_H - 56; f.vy = -Math.abs(f.vy); }
  }

  // Smoothly camouflage fish color to match background RGB underneath
  const targetColor = sampleBackgroundColor(f.x, f.y);
  const adaptRate = Math.min(1, dt * 8.5);
  f.r += (targetColor.r - f.r) * adaptRate;
  f.g += (targetColor.g - f.g) * adaptRate;
  f.b += (targetColor.b - f.b) * adaptRate;
}

function drawBadisFish(x, y, facing, scale, r, g, b, now, shiver = false, isTarget = false) {
  ctx.save();
  let drawX = x;
  let drawY = y;
  if (shiver) {
    drawX += Math.sin(now * 0.065) * 4.5;
    drawY += Math.cos(now * 0.075) * 2.5;
  }

  ctx.translate(drawX, drawY);
  ctx.scale(facing * scale, scale);

  const cr = Math.round(r);
  const cg = Math.round(g);
  const cb = Math.round(b);
  const darkR = Math.max(0, cr - 28);
  const darkG = Math.max(0, cg - 28);
  const darkB = Math.max(0, cb - 28);
  const lightR = Math.min(255, cr + 22);
  const lightG = Math.min(255, cg + 22);
  const lightB = Math.min(255, cb + 22);

  // Gentle tail fin wag
  const tailWag = Math.sin(now * (shiver ? 0.04 : 0.008)) * 0.14;
  ctx.save();
  ctx.translate(-22, 0);
  ctx.rotate(tailWag);
  ctx.fillStyle = `rgba(${darkR}, ${darkG}, ${darkB}, 0.85)`;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, -9);
  ctx.lineTo(-11, 0);
  ctx.lineTo(-14, 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dorsal & anal fins (characteristic Badis badis rounded fins)
  ctx.fillStyle = `rgba(${darkR}, ${darkG}, ${darkB}, 0.78)`;
  ctx.beginPath();
  ctx.ellipse(-3, -11, 14, 5, -0.1, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-5, 10, 10, 4.5, 0.1, 0, Math.PI);
  ctx.fill();

  // Body
  const bodyGrad = ctx.createLinearGradient(0, -12, 0, 12);
  bodyGrad.addColorStop(0, `rgb(${darkR}, ${darkG}, ${darkB})`);
  bodyGrad.addColorStop(0.5, `rgb(${cr}, ${cg}, ${cb})`);
  bodyGrad.addColorStop(1, `rgb(${lightR}, ${lightG}, ${lightB})`);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle vertical camouflage bars
  ctx.fillStyle = `rgba(${darkR}, ${darkG}, ${darkB}, 0.38)`;
  for (const bx of [-11, -3, 5]) {
    ctx.beginPath();
    ctx.ellipse(bx, 0, 2.3, 9.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle outline (slightly clearer during HIDE/REVEAL, camouflaged during SEEK)
  ctx.strokeStyle = isTarget && state.phase !== PHASE.SEEK
    ? 'rgba(255, 255, 255, 0.55)'
    : `rgba(${darkR}, ${darkG}, ${darkB}, 0.45)`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 11.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Eye
  ctx.fillStyle = `rgba(${darkR}, ${darkG}, ${darkB}, 0.9)`;
  ctx.beginPath();
  ctx.arc(15, -2.2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(15.8, -3, 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawScene(now) {
  // Draw background image
  ctx.drawImage(bgCanvas, 0, 0);

  // Ambient fish
  for (const af of state.ambientFish) {
    drawBadisFish(af.x, af.y, af.facing, af.size, af.r, af.g, af.b, now, false, false);
  }

  // Target Badis badis (hidden behind handoff overlay during HANDOFF)
  if (state.phase !== PHASE.HANDOFF && state.phase !== PHASE.TITLE) {
    const f = state.fish;
    const isShivering =
      state.currentPersonality.id === 'bikubiku' &&
      (f.shiverPhase % 2.8) < 0.75;

    drawBadisFish(f.x, f.y, f.facing, 1.0, f.r, f.g, f.b, now, isShivering, true);

    // Hider placement guide ring
    if (state.phase === PHASE.HIDE) {
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Reveal spotlight after round ends
    if (state.phase === PHASE.REVEAL || state.phase === PHASE.RESULT) {
      ctx.save();
      ctx.strokeStyle = state.foundBySeeker ? '#34d399' : '#fbbf24';
      ctx.lineWidth = 4;
      ctx.shadowColor = state.foundBySeeker ? '#34d399' : '#fbbf24';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Effects (ripples & floating penalties/hits)
  for (const ef of state.effects) {
    const progress = 1 - ef.life / ef.maxLife;
    const alpha = Math.max(0, 1 - progress);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = ef.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ef.x, ef.y, 12 + progress * 44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '900 24px "M PLUS Rounded 1c", Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeText(ef.text, ef.x, ef.y - 22 - progress * 28);
    ctx.fillStyle = ef.color;
    ctx.fillText(ef.text, ef.x, ef.y - 22 - progress * 28);
    ctx.restore();
  }
}

function tick(now) {
  const dt = state.lastFrameTime ? Math.min(0.1, (now - state.lastFrameTime) / 1000) : 0;
  state.lastFrameTime = now;

  if (state.phase === PHASE.HIDE || state.phase === PHASE.SEEK) {
    updateFishBehavior(dt, now);
  }

  if (state.phase === PHASE.SEEK) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      syncHud();
      finishRound(false);
    } else {
      syncHud();
    }
  } else if (state.phase === PHASE.REVEAL) {
    state.revealTimer -= dt;
    if (state.revealTimer <= 0) {
      state.phase = PHASE.RESULT;
      roundOverlay.classList.remove('hidden');
      syncHud();
    }
  }

  for (let i = state.effects.length - 1; i >= 0; i--) {
    state.effects[i].life -= dt;
    if (state.effects[i].life <= 0) {
      state.effects.splice(i, 1);
    }
  }

  drawScene(now);
  requestAnimationFrame(tick);
}

// Event Listeners
stageButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    stageButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedStageId = btn.dataset.stage;
  });
});

btnMute.addEventListener('click', () => {
  sound.toggleMute();
  updateMuteIcon();
});

btnStart.addEventListener('click', () => startRound(true));
btnHidden.addEventListener('click', confirmHidden);
btnStartSeek.addEventListener('click', startSeeking);
btnNextGame.addEventListener('click', () => startRound(false));
btnQuit.addEventListener('click', () => {
  state.phase = PHASE.TITLE;
  roundOverlay.classList.add('hidden');
  titleOverlay.classList.remove('hidden');
  syncHud();
});

window.addEventListener('resize', resizeCanvas);

// Initialize
updateMuteIcon();
resizeCanvas();
renderBackgroundToOffscreen();
requestAnimationFrame(tick);
