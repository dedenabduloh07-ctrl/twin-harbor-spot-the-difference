// game.js — Twin Harbor's rules and frame loop. It owns the state
// (scene, found set, score, combo, clock), turns clicks and keys into
// finds and misses, and draws the two panels with their markers,
// sparkles, hint pulses and magnifier over the pictures paint.js made.

import { SCENES, twinItems } from './scenes.js';
import { paintScene, PANEL_W, PANEL_H } from './paint.js';
import * as sound from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

const PANELS = [
  { x: 10, y: 36, label: 'ORIGINAL' },
  { x: 620, y: 36, label: 'THE TWIN' },
];

const el = (id) => document.getElementById(id);
const hud = {
  levelName: el('level-name'),
  found: el('found-count'),
  remain: el('remain-count'),
  time: el('time-left'),
  timeStat: el('stat-time'),
  score: el('score'),
  hintCount: el('hint-count'),
  message: el('message'),
  progress: el('progress'),
  overlay: el('overlay'),
  overlayTitle: el('overlay-title'),
  overlayText: el('overlay-text'),
  overlayStars: el('overlay-stars'),
  overlayButtons: el('overlay-buttons'),
  btnHint: el('btn-hint'),
  btnMagnifier: el('btn-magnifier'),
  btnRestart: el('btn-restart'),
  btnSound: el('btn-sound'),
};

const state = {
  mode: 'title', // title | playing | clear | timeup
  sceneIndex: 0,
  scene: SCENES[0],
  panels: [null, null], // offscreen canvases, painted once per scene
  found: new Set(),
  foundAt: new Map(), // difference id -> timestamp, for the pop-in
  score: 0,
  combo: 0,
  lastFindAt: 0,
  mistakes: 0,
  hintsLeft: 0,
  timeLeft: 0,
  hintPulse: null, // {difference, until}
  missMarks: [], // {panel, x, y, at}
  sparkles: [], // {panel, x, y, vx, vy, at}
  shakeUntil: 0,
  mouse: null, // {x, y} in canvas coords
  magnifier: false,
  cursor: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  cleared: new Set(),
  frozen: false, // screenshot staging: clock held still
};

// ---------------------------------------------------------------- setup

function paintPanels(scene) {
  const make = (items) => {
    const off = document.createElement('canvas');
    off.width = PANEL_W;
    off.height = PANEL_H;
    paintScene(off.getContext('2d'), scene, items);
    return off;
  };
  state.panels = [make(scene.items), make(twinItems(scene))];
}

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.scene = SCENES[index];
  state.found = new Set();
  state.foundAt = new Map();
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = state.scene.hints;
  state.timeLeft = state.scene.timeLimit;
  state.hintPulse = null;
  state.missMarks = [];
  state.sparkles = [];
  if (!keepScore) state.score = 0;
  paintPanels(state.scene);
  buildProgressPips();
  hideOverlay();
  state.mode = 'playing';
  say(`${state.scene.name}: ${state.scene.differences.length} differences are hiding. ${state.scene.subtitle}`);
  updateHud();
}

function buildProgressPips() {
  hud.progress.innerHTML = '';
  for (const difference of state.scene.differences) {
    const pip = document.createElement('span');
    pip.className = 'pip';
    pip.dataset.id = difference.id;
    hud.progress.appendChild(pip);
  }
}

function say(text) {
  hud.message.textContent = text;
}

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function updateHud() {
  const total = state.scene.differences.length;
  const found = state.found.size;
  hud.levelName.textContent = state.scene.name;
  hud.found.textContent = `${found} of ${total}`;
  hud.remain.textContent = String(total - found);
  hud.time.textContent = formatTime(state.timeLeft);
  hud.timeStat.classList.toggle('low', state.mode === 'playing' && state.timeLeft <= 30);
  hud.score.textContent = String(state.score);
  hud.hintCount.textContent = String(state.hintsLeft);
  hud.btnHint.disabled = state.mode !== 'playing' || state.hintsLeft <= 0;
  for (const pip of hud.progress.children) {
    pip.classList.toggle('found', state.found.has(pip.dataset.id));
  }
}

// ------------------------------------------------------------- overlays

function showOverlay(title, text, stars, buttons) {
  hud.overlayTitle.textContent = title;
  hud.overlayText.textContent = text;
  hud.overlayStars.textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  hud.overlayButtons.innerHTML = '';
  for (const button of buttons) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = button.label;
    if (button.primary) node.className = 'primary';
    node.addEventListener('click', () => {
      sound.playClick();
      button.onClick();
    });
    hud.overlayButtons.appendChild(node);
  }
  hud.overlay.hidden = false;
}

function hideOverlay() {
  hud.overlay.hidden = true;
}

function showTitle() {
  state.mode = 'title';
  paintPanels(state.scene);
  buildProgressPips();
  updateHud();
  showOverlay(
    'Twin Harbor',
    'Two pictures, nearly twins. Click every difference you can find\nin either picture before the clock runs out.\nQuick finds in a row build a combo; a wrong click costs time.',
    0,
    SCENES.map((scene, i) => ({
      label: `${i + 1}. ${scene.name} (${scene.differences.length})`,
      primary: i === 0,
      onClick: () => startScene(i, false),
    })),
  );
}

function starsForClear() {
  const timeShare = state.timeLeft / state.scene.timeLimit;
  if (state.mistakes <= 1 && timeShare > 0.25) return 3;
  if (state.mistakes <= 4 && timeShare > 0.08) return 2;
  return 1;
}

function sceneCleared() {
  state.mode = 'clear';
  state.cleared.add(state.sceneIndex);
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  sound.playClear();
  say(`Every difference found in ${state.scene.name}. Time bonus +${timeBonus}.`);
  updateHud();
  const last = state.sceneIndex === SCENES.length - 1;
  const buttons = [];
  if (!last) {
    buttons.push({
      label: `Next: ${SCENES[state.sceneIndex + 1].name}`,
      primary: true,
      onClick: () => startScene(state.sceneIndex + 1),
    });
  } else {
    buttons.push({
      label: 'Play again from the harbor',
      primary: true,
      onClick: () => startScene(0, false),
    });
  }
  buttons.push({ label: 'Replay this scene', onClick: () => startScene(state.sceneIndex) });
  buttons.push({ label: 'All scenes', onClick: showTitle });
  showOverlay(
    last ? 'Every twin solved!' : `${state.scene.name} solved!`,
    `All ${state.scene.differences.length} differences found with ${formatTime(state.timeLeft)} to spare.\nTime bonus +${timeBonus} · Score ${state.score}${last ? '\nYou cleared all three scenes. The harbor is yours.' : ''}`,
    starsForClear(),
    buttons,
  );
}

function timeUp() {
  state.mode = 'timeup';
  state.timeLeft = 0;
  sound.playTimeUp();
  updateHud();
  const left = state.scene.differences.length - state.found.size;
  showOverlay(
    'Out of time',
    `${left} difference${left === 1 ? ' was' : 's were'} still hiding in ${state.scene.name}.\nScore ${state.score}. The twins are patient — try again.`,
    0,
    [
      { label: 'Try this scene again', primary: true, onClick: () => startScene(state.sceneIndex) },
      { label: 'All scenes', onClick: showTitle },
    ],
  );
}

// --------------------------------------------------------------- rules

function markAt(panel, x, y, now) {
  if (state.mode !== 'playing') return;
  let nearest = null;
  let nearestDist = Infinity;
  for (const difference of state.scene.differences) {
    const dist = Math.hypot(x - difference.x, y - difference.y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = difference;
    }
  }
  if (nearest && nearestDist <= nearest.r + 8) {
    if (state.found.has(nearest.id)) {
      say('That one is already marked. Keep hunting.');
      return;
    }
    findDifference(nearest, panel, now);
    return;
  }
  missAt(panel, x, y, now);
}

function findDifference(difference, panel, now) {
  state.found.add(difference.id);
  state.foundAt.set(difference.id, now);
  state.combo = now - state.lastFindAt <= 6000 ? state.combo + 1 : 1;
  state.lastFindAt = now;
  const points = 100 + 25 * (state.combo - 1);
  state.score += points;
  sound.playFind(state.combo);
  burstSparkles(panel, difference.x, difference.y, now);
  burstSparkles(1 - panel, difference.x, difference.y, now);
  const left = state.scene.differences.length - state.found.size;
  say(
    `${difference.label}! +${points}${state.combo > 1 ? ` (combo ×${state.combo})` : ''}` +
      (left > 0 ? ` — ${left} still hiding.` : ''),
  );
  updateHud();
  if (left === 0) sceneCleared();
}

function missAt(panel, x, y, now) {
  state.mistakes += 1;
  state.combo = 0;
  state.score = Math.max(0, state.score - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.missMarks.push({ panel, x, y, at: now });
  state.shakeUntil = now + 320;
  sound.playMiss();
  say('Nothing different there. −25 points, −5 seconds.');
  updateHud();
  if (state.timeLeft <= 0) timeUp();
}

function useHint(now) {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  const hiding = state.scene.differences.filter((d) => !state.found.has(d.id));
  if (!hiding.length) return;
  const pick = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintPulse = { difference: pick, until: now + 1700 };
  sound.playHint();
  say('A hint glows on both pictures… −50 points.');
  updateHud();
}

function burstSparkles(panel, x, y, now) {
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 0.05 + Math.random() * 0.09;
    state.sparkles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.03,
      at: now,
      hue: ['#ffd968', '#1f7a72', '#f2994a', '#ffffff'][i % 4],
    });
  }
}

// -------------------------------------------------------------- drawing

function roundedClip(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.clip();
}

function drawMarker(panel, difference, now) {
  const at = state.foundAt.get(difference.id) ?? now - 1000;
  const age = Math.min(1, (now - at) / 380);
  const pop = 1 + (1 - age) * (1 - age) * 0.9;
  const r = Math.max(27, difference.r * 0.84) * pop;
  const x = panel.x + difference.x;
  const y = panel.y + difference.y;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#1f7a72';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // A small tick badge riding the ring's shoulder.
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#1f7a72';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 4.5);
  ctx.lineTo(bx + 5.5, by - 4);
  ctx.stroke();
}

function drawHintPulse(panel, difference, now) {
  const left = state.hintPulse.until - now;
  const wave = 0.5 + 0.5 * Math.sin(now / 130);
  const r = Math.max(34, difference.r) + wave * 12;
  ctx.beginPath();
  ctx.arc(panel.x + difference.x, panel.y + difference.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(233,161,59,${0.35 + 0.55 * Math.min(1, left / 500)})`;
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawMissMarks(now) {
  state.missMarks = state.missMarks.filter((mark) => now - mark.at < 750);
  for (const mark of state.missMarks) {
    const panel = PANELS[mark.panel];
    const fade = 1 - (now - mark.at) / 750;
    const x = panel.x + mark.x;
    const y = panel.y + mark.y;
    ctx.strokeStyle = `rgba(194,47,47,${fade})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11);
    ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11);
    ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
  }
}

function drawSparkles(now) {
  state.sparkles = state.sparkles.filter((s) => now - s.at < 720);
  for (const s of state.sparkles) {
    const age = now - s.at;
    const panel = PANELS[s.panel];
    const x = panel.x + s.x + s.vx * age;
    const y = panel.y + s.y + s.vy * age + age * age * 0.00006;
    ctx.globalAlpha = 1 - age / 720;
    ctx.fillStyle = s.hue;
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMagnifier() {
  if (!state.magnifier || !state.mouse || state.mode !== 'playing') return;
  const { x, y } = state.mouse;
  const panelIndex = PANELS.findIndex(
    (p) => x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H,
  );
  if (panelIndex < 0) return;
  const panel = PANELS[panelIndex];
  const zoom = 1.9;
  const lensR = 88;
  const srcR = lensR / zoom;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, lensR, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    state.panels[panelIndex],
    x - panel.x - srcR, y - panel.y - srcR, srcR * 2, srcR * 2,
    x - lensR, y - lensR, lensR * 2, lensR * 2,
  );
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, lensR, 0, Math.PI * 2);
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, lensR - 4, 0, Math.PI * 2);
  ctx.strokeStyle = '#e9a13b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + lensR * 0.68, y + lensR * 0.68);
  ctx.lineTo(x + lensR * 1.08, y + lensR * 1.08);
  ctx.stroke();
}

function drawKeyboardCursor(now) {
  if (!state.cursor.visible || state.mode !== 'playing') return;
  const panel = PANELS[state.cursor.panel];
  const x = panel.x + state.cursor.x;
  const y = panel.y + state.cursor.y;
  const r = 20 + Math.sin(now / 240) * 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#d96f32';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#d96f32';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
}

function draw(now) {
  ctx.fillStyle = '#2c3e4c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const shaking = now < state.shakeUntil;
  const shakeX = shaking ? Math.sin(now / 26) * 4 * ((state.shakeUntil - now) / 320) : 0;

  PANELS.forEach((panel, i) => {
    ctx.fillStyle = '#cfe0ea';
    ctx.font = '800 15px "Avenir Next", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(panel.label, panel.x + 4, 20);
    ctx.fillStyle = '#e9a13b';
    ctx.beginPath();
    ctx.arc(panel.x + PANEL_W - 12, 20, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(shakeX, 0);
    roundedClip(panel.x, panel.y, PANEL_W, PANEL_H, 10);
    ctx.drawImage(state.panels[i], panel.x, panel.y);
    ctx.restore();

    for (const difference of state.scene.differences) {
      if (state.found.has(difference.id)) drawMarker(panel, difference, now);
    }
    if (state.hintPulse && now < state.hintPulse.until) {
      drawHintPulse(panel, state.hintPulse.difference, now);
    }
  });

  drawMissMarks(now);
  drawSparkles(now);
  drawKeyboardCursor(now);
  drawMagnifier();
}

// ---------------------------------------------------------------- loop

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === 'playing' && !state.frozen) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      timeUp();
    } else if (Math.ceil(state.timeLeft) !== Math.ceil(state.timeLeft + dt)) {
      updateHud();
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- input

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  state.mouse = canvasPoint(event);
  state.cursor.visible = false;
});

canvas.addEventListener('pointerleave', () => {
  state.mouse = null;
});

canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  const panelIndex = PANELS.findIndex(
    (p) => point.x >= p.x && point.x <= p.x + PANEL_W && point.y >= p.y && point.y <= p.y + PANEL_H,
  );
  if (panelIndex < 0) return;
  const panel = PANELS[panelIndex];
  markAt(panelIndex, point.x - panel.x, point.y - panel.y, performance.now());
});

hud.btnHint.addEventListener('click', () => useHint(performance.now()));
hud.btnRestart.addEventListener('click', () => {
  sound.playClick();
  startScene(state.sceneIndex);
});
hud.btnMagnifier.addEventListener('click', () => setMagnifier(!state.magnifier));
hud.btnSound.addEventListener('click', () => {
  const next = !sound.isMuted();
  sound.setMuted(next);
  hud.btnSound.textContent = next ? 'Sound off' : 'Sound on';
  if (!next) sound.playClick();
});

function setMagnifier(on) {
  state.magnifier = on;
  hud.btnMagnifier.classList.toggle('toggled', on);
  canvas.style.cursor = on ? 'none' : 'crosshair';
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const now = performance.now();
  if (key === 'h') useHint(now);
  else if (key === 'm') setMagnifier(!state.magnifier);
  else if (key === 'r' && state.mode !== 'title') startScene(state.sceneIndex);
  else if (['1', '2', '3'].includes(key)) startScene(Number(key) - 1, state.mode !== 'title');
  else if (key === 'shift') setMagnifier(true);
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    state.cursor.visible = true;
    const step = event.shiftKey ? 42 : 16;
    if (key === 'arrowleft') moveCursor(-step, 0);
    if (key === 'arrowright') moveCursor(step, 0);
    if (key === 'arrowup') moveCursor(0, -step);
    if (key === 'arrowdown') moveCursor(0, step);
  } else if ((key === 'enter' || key === ' ') && state.cursor.visible) {
    event.preventDefault();
    markAt(state.cursor.panel, state.cursor.x, state.cursor.y, now);
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'shift' && !hud.btnMagnifier.classList.contains('toggled')) {
    setMagnifier(false);
  }
});

// The keyboard cursor roams both pictures: crossing the gap between
// them carries it into the twin at the same height.
function moveCursor(dx, dy) {
  const cursor = state.cursor;
  cursor.x += dx;
  cursor.y = Math.max(8, Math.min(PANEL_H - 8, cursor.y + dy));
  if (cursor.x > PANEL_W - 8 && cursor.panel === 0) {
    cursor.panel = 1;
    cursor.x = 10;
  } else if (cursor.x < 8 && cursor.panel === 1) {
    cursor.panel = 0;
    cursor.x = PANEL_W - 10;
  }
  cursor.x = Math.max(8, Math.min(PANEL_W - 8, cursor.x));
}

// ------------------------------------------------- staged first screen
// Deep links can open a scene mid-hunt (?scene=2&found=4), which is
// also how the screenshots in the repository were taken: real renders
// of this same code, with the clock held still.

function stageFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('scene') && !params.has('screen')) {
    showTitle();
    return;
  }
  const sceneIndex = Math.max(0, Math.min(SCENES.length - 1, Number(params.get('scene') || 1) - 1));
  startScene(sceneIndex, false);
  const foundCount = Math.max(0, Number(params.get('found') || 0));
  const now = performance.now();
  state.scene.differences.slice(0, foundCount).forEach((difference, i) => {
    state.found.add(difference.id);
    state.foundAt.set(difference.id, now - 2000 - i * 400);
  });
  if (params.has('score')) state.score = Number(params.get('score'));
  if (params.has('time')) state.timeLeft = Number(params.get('time'));
  if (params.has('hints')) state.hintsLeft = Number(params.get('hints'));
  state.frozen = true;
  const screen = params.get('screen');
  if (screen === 'title') showTitle();
  else if (screen === 'clear') {
    state.scene.differences.forEach((difference, i) => {
      state.found.add(difference.id);
      state.foundAt.set(difference.id, now - 2000 - i * 300);
    });
    sceneCleared();
  } else {
    const left = state.scene.differences.length - state.found.size;
    say(`Found ${state.found.size} so far — ${left} still hiding. Click a difference in either picture.`);
    updateHud();
  }
}

stageFromUrl();
requestAnimationFrame(frame);
