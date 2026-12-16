// paint.js — every picture in Twin Harbor is drawn here, one small
// painter per kind of thing. A scene is a list of items; paintScene
// lays the background, then paints each item in order. The twin panel
// paints the same list after the scene's differences have edited it,
// so the two pictures can only differ where a difference says so.

export const PANEL_W = 590;
export const PANEL_H = 440;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function stroke(ctx, points, color, width, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// A soft vertical wash plus the flat bands a scene stands on: sea,
// quay, lawn, hill. Bands may carry a scalloped top edge (waves,
// hedges) drawn as a row of overlapping arcs.
export function paintBackground(ctx, bg) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, bg.sky[0]);
  sky.addColorStop(1, bg.sky[1]);
  rect(ctx, 0, 0, PANEL_W, PANEL_H, sky);

  if (bg.stars) {
    // A fixed scatter, the same in both panels: seeded by position so
    // it never flickers between frames or between the twins.
    for (let i = 0; i < 90; i++) {
      const x = (i * 173 + 41) % PANEL_W;
      const y = (i * 97 + 13) % 250;
      const r = 0.8 + ((i * 7) % 3) * 0.55;
      circle(ctx, x, y, r, i % 5 === 0 ? '#ffe9b8' : '#dfe9ff');
    }
  }

  if (bg.hills) {
    ctx.beginPath();
    ctx.moveTo(0, bg.hills.y + 46);
    ctx.quadraticCurveTo(120, bg.hills.y - 34, 250, bg.hills.y + 18);
    ctx.quadraticCurveTo(380, bg.hills.y - 52, 500, bg.hills.y + 6);
    ctx.quadraticCurveTo(560, bg.hills.y - 18, PANEL_W, bg.hills.y + 22);
    ctx.lineTo(PANEL_W, PANEL_H);
    ctx.lineTo(0, PANEL_H);
    ctx.closePath();
    ctx.fillStyle = bg.hills.color;
    ctx.fill();
  }

  for (const band of bg.bands) {
    rect(ctx, 0, band.y, PANEL_W, band.h, band.color);
    if (band.scallop) {
      ctx.fillStyle = band.color;
      for (let x = -10; x < PANEL_W + 20; x += 34) {
        ctx.beginPath();
        ctx.arc(x + (band.offset || 0), band.y + 2, 19, Math.PI, 0);
        ctx.fill();
      }
    }
    if (band.planks) {
      ctx.strokeStyle = 'rgba(90,58,32,0.35)';
      ctx.lineWidth = 2;
      for (let x = 26; x < PANEL_W; x += 52) {
        ctx.beginPath();
        ctx.moveTo(x, band.y + 4);
        ctx.lineTo(x - 8, band.y + band.h - 2);
        ctx.stroke();
      }
    }
  }
}

function paintSun(ctx, it) {
  const r = 34 * it.s;
  const glow = ctx.createRadialGradient(it.x, it.y, r * 0.4, it.x, it.y, r * 2.5);
  glow.addColorStop(0, 'rgba(255,214,120,0.75)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  circle(ctx, it.x, it.y, r * 2.5, glow);
  ctx.strokeStyle = it.c2 || '#f2a93b';
  ctx.lineWidth = 5 * it.s;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(it.x + Math.cos(a) * r * 1.22, it.y + Math.sin(a) * r * 1.22);
    ctx.lineTo(it.x + Math.cos(a) * r * 1.52, it.y + Math.sin(a) * r * 1.52);
    ctx.stroke();
  }
  circle(ctx, it.x, it.y, r, it.c);
  circle(ctx, it.x - r * 0.3, it.y - r * 0.25, r * 0.42, 'rgba(255,255,255,0.35)');
}

function paintMoon(ctx, it) {
  const r = 30 * it.s;
  const glow = ctx.createRadialGradient(it.x, it.y, r * 0.5, it.x, it.y, r * 2.6);
  glow.addColorStop(0, 'rgba(230,238,255,0.5)');
  glow.addColorStop(1, 'rgba(230,238,255,0)');
  circle(ctx, it.x, it.y, r * 2.6, glow);
  circle(ctx, it.x, it.y, r, it.c);
  circle(ctx, it.x - r * 0.35, it.y + r * 0.2, r * 0.16, 'rgba(160,170,200,0.55)');
  circle(ctx, it.x + r * 0.3, it.y - r * 0.35, r * 0.12, 'rgba(160,170,200,0.5)');
  circle(ctx, it.x + r * 0.45, it.y + r * 0.4, r * 0.1, 'rgba(160,170,200,0.45)');
  if (it.phase) {
    // The bite that makes it a crescent, in the sky's own colour.
    circle(ctx, it.x + r * it.phase, it.y - r * 0.18, r * 0.86, it.c2);
  }
}

function paintCloud(ctx, it) {
  const s = it.s;
  ellipse(ctx, it.x, it.y, 46 * s, 17 * s, it.c);
  ellipse(ctx, it.x - 26 * s, it.y + 5 * s, 30 * s, 13 * s, it.c);
  ellipse(ctx, it.x + 28 * s, it.y + 5 * s, 32 * s, 14 * s, it.c);
  ellipse(ctx, it.x - 4 * s, it.y - 11 * s, 30 * s, 16 * s, it.c);
}

function paintGull(ctx, it) {
  const s = it.s;
  const f = it.flip ? -1 : 1;
  ctx.strokeStyle = it.c;
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(it.x - 16 * s * f, it.y + 3 * s);
  ctx.quadraticCurveTo(it.x - 6 * s * f, it.y - 7 * s, it.x, it.y);
  ctx.quadraticCurveTo(it.x + 7 * s * f, it.y - 8 * s, it.x + 17 * s * f, it.y + 2 * s);
  ctx.stroke();
}

function paintLighthouse(ctx, it) {
  const s = it.s;
  const w = 44 * s;
  const h = 168 * s;
  const x = it.x - w / 2;
  const y = it.y - h;
  // Rocks it stands on.
  ellipse(ctx, it.x, it.y + 4 * s, 52 * s, 14 * s, '#7d8a94');
  ellipse(ctx, it.x - 30 * s, it.y + 8 * s, 30 * s, 10 * s, '#697680');
  // Tapered tower with painted stripes.
  const taper = 7 * s;
  poly(ctx, [[x + taper, y + 26 * s], [x + w - taper, y + 26 * s], [x + w, it.y], [x, it.y]], '#fdf6e9');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + taper, y + 26 * s);
  ctx.lineTo(x + w - taper, y + 26 * s);
  ctx.lineTo(x + w, it.y);
  ctx.lineTo(x, it.y);
  ctx.closePath();
  ctx.clip();
  rect(ctx, x - 2, y + 58 * s, w + 4, 26 * s, it.c);
  rect(ctx, x - 2, y + 112 * s, w + 4, 26 * s, it.c);
  ctx.restore();
  // Gallery, lamp room and cap.
  rect(ctx, x + 2 * s, y + 18 * s, w - 4 * s, 9 * s, '#33424f');
  rect(ctx, it.x - 11 * s, y - 8 * s, 22 * s, 26 * s, it.lit ? '#ffd968' : '#9fb6c4');
  stroke(ctx, [[it.x - 11 * s, y - 8 * s], [it.x - 11 * s, y + 18 * s]], '#33424f', 3 * s);
  stroke(ctx, [[it.x + 11 * s, y - 8 * s], [it.x + 11 * s, y + 18 * s]], '#33424f', 3 * s);
  poly(ctx, [[it.x - 17 * s, y - 8 * s], [it.x + 17 * s, y - 8 * s], [it.x, y - 30 * s]], it.c);
  // Door and a small window.
  roundRect(ctx, it.x - 8 * s, it.y - 34 * s, 16 * s, 34 * s, 7 * s, '#5a4232');
  circle(ctx, it.x, y + 98 * s, 6 * s, '#33424f');
}

function paintHouse(ctx, it) {
  const s = it.s;
  const w = 92 * s;
  const h = 74 * s;
  const x = it.x - w / 2;
  const y = it.y - h;
  rect(ctx, x, y, w, h, it.c);
  poly(ctx, [[x - 8 * s, y + 2 * s], [x + w + 8 * s, y + 2 * s], [it.x, y - 40 * s]], it.c2);
  rect(ctx, it.x + 22 * s, y - 34 * s, 13 * s, 26 * s, '#8a6a52');
  roundRect(ctx, it.x - 11 * s, it.y - 42 * s, 22 * s, 42 * s, 4 * s, '#6b4a33');
  circle(ctx, it.x + 6 * s, it.y - 21 * s, 2.4 * s, '#ffd968');
  const windows = it.windows ?? 2;
  const spots = [[x + 14 * s, y + 16 * s], [x + w - 34 * s, y + 16 * s], [x + 14 * s, y + 44 * s]];
  for (let i = 0; i < windows; i++) {
    const [wx, wy] = spots[i];
    rect(ctx, wx, wy, 20 * s, 20 * s, it.lit ? '#ffd968' : '#bcd9e8');
    stroke(ctx, [[wx + 10 * s, wy], [wx + 10 * s, wy + 20 * s]], '#6b4a33', 2.4 * s);
    stroke(ctx, [[wx, wy + 10 * s], [wx + 20 * s, wy + 10 * s]], '#6b4a33', 2.4 * s);
  }
}

function paintBoat(ctx, it) {
  const s = it.s;
  const f = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(f, 1);
  // Hull with a painted stripe and a reflection smudge.
  ellipse(ctx, 0, 26 * s, 52 * s, 6 * s, 'rgba(255,255,255,0.35)');
  poly(ctx, [[-56 * s, 0], [56 * s, 0], [40 * s, 24 * s], [-38 * s, 24 * s]], it.c);
  poly(ctx, [[-56 * s, 0], [56 * s, 0], [52 * s, 8 * s], [-52 * s, 8 * s]], it.c2);
  // Mast, boom, big sail and jib.
  stroke(ctx, [[-4 * s, 0], [-4 * s, -104 * s]], '#6b4a33', 4.5 * s);
  poly(ctx, [[0, -100 * s], [0, -8 * s], [44 * s, -8 * s]], it.sail);
  poly(ctx, [[-9 * s, -96 * s], [-9 * s, -8 * s], [-42 * s, -8 * s]], it.sail2 || '#fdf6e9');
  if (it.flag) {
    poly(ctx, [[-4 * s, -104 * s], [-4 * s, -90 * s], [16 * s, -97 * s]], it.flag);
  }
  circle(ctx, 18 * s, 15 * s, 4.5 * s, '#fdf6e9');
  circle(ctx, -16 * s, 15 * s, 4.5 * s, '#fdf6e9');
  ctx.restore();
}

function paintRowboat(ctx, it) {
  const s = it.s;
  ellipse(ctx, it.x, it.y + 16 * s, 40 * s, 5 * s, 'rgba(255,255,255,0.3)');
  poly(ctx, [[it.x - 44 * s, it.y], [it.x + 44 * s, it.y], [it.x + 30 * s, it.y + 17 * s], [it.x - 30 * s, it.y + 17 * s]], it.c);
  rect(ctx, it.x - 44 * s, it.y - 4 * s, 88 * s, 6 * s, it.c2);
  stroke(ctx, [[it.x + 6 * s, it.y - 2 * s], [it.x + 34 * s, it.y - 20 * s]], '#8a6a52', 4 * s);
  ellipse(ctx, it.x + 38 * s, it.y - 22 * s, 9 * s, 4 * s, '#a97e5c', -0.6);
  if (it.lantern) {
    stroke(ctx, [[it.x - 34 * s, it.y], [it.x - 34 * s, it.y - 26 * s]], '#5a4232', 3.5 * s);
    circle(ctx, it.x - 34 * s, it.y - 32 * s, 10 * s, 'rgba(255,201,92,0.4)');
    roundRect(ctx, it.x - 39 * s, it.y - 39 * s, 10 * s, 14 * s, 3 * s, '#ffd968');
  }
}

function paintCrate(ctx, it) {
  const s = it.s;
  const n = it.n ?? 1;
  for (let i = 0; i < n; i++) {
    const x = it.x - 21 * s;
    const y = it.y - (i + 1) * 40 * s;
    rect(ctx, x, y, 42 * s, 40 * s, i % 2 ? '#c08b57' : '#b57e4c');
    ctx.strokeStyle = 'rgba(90,58,32,0.55)';
    ctx.lineWidth = 2.4 * s;
    ctx.strokeRect(x + 3 * s, y + 3 * s, 36 * s, 34 * s);
    stroke(ctx, [[x + 3 * s, y + 3 * s], [x + 39 * s, y + 37 * s]], 'rgba(90,58,32,0.4)', 2.4 * s);
    stroke(ctx, [[x + 39 * s, y + 3 * s], [x + 3 * s, y + 37 * s]], 'rgba(90,58,32,0.4)', 2.4 * s);
  }
}

function paintBarrel(ctx, it) {
  const s = it.s;
  ellipse(ctx, it.x, it.y - 26 * s, 17 * s, 26 * s, it.c);
  ellipse(ctx, it.x, it.y - 50 * s, 15 * s, 5.5 * s, it.c2);
  ctx.strokeStyle = 'rgba(70,45,28,0.6)';
  ctx.lineWidth = 3 * s;
  for (const dy of [-40, -26, -12]) {
    ctx.beginPath();
    ctx.ellipse(it.x, it.y + dy * s, 17 * s, 6 * s, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
}

function paintFlagpole(ctx, it) {
  const s = it.s;
  stroke(ctx, [[it.x, it.y], [it.x, it.y - 118 * s]], '#7a5c40', 4.5 * s);
  circle(ctx, it.x, it.y - 121 * s, 4.5 * s, '#e9a13b');
  // A waving pennant: two curves meeting at the fly end.
  ctx.beginPath();
  ctx.moveTo(it.x, it.y - 118 * s);
  ctx.quadraticCurveTo(it.x + 26 * s, it.y - 124 * s, it.x + 50 * s, it.y - 112 * s);
  ctx.quadraticCurveTo(it.x + 26 * s, it.y - 104 * s, it.x, it.y - 98 * s);
  ctx.closePath();
  ctx.fillStyle = it.c;
  ctx.fill();
  if (it.stripe) {
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - 110 * s);
    ctx.quadraticCurveTo(it.x + 26 * s, it.y - 115 * s, it.x + 50 * s, it.y - 112 * s);
    ctx.quadraticCurveTo(it.x + 26 * s, it.y - 108 * s, it.x, it.y - 104 * s);
    ctx.closePath();
    ctx.fillStyle = it.stripe;
    ctx.fill();
  }
}

function paintFish(ctx, it) {
  const s = it.s;
  const f = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(f, 1);
  ctx.rotate(-0.5);
  ellipse(ctx, 0, 0, 17 * s, 8 * s, it.c);
  poly(ctx, [[-15 * s, 0], [-27 * s, -10 * s], [-27 * s, 10 * s]], it.c2);
  circle(ctx, 9 * s, -2 * s, 2.2 * s, '#22303c');
  ctx.restore();
  // Splash rings where it left the water.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2.4 * s;
  for (const r of [10, 18]) {
    ctx.beginPath();
    ctx.ellipse(it.x - 12 * s * f, it.y + 22 * s, r * s, r * 0.32 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintBuoy(ctx, it) {
  const s = it.s;
  ellipse(ctx, it.x, it.y + 8 * s, 20 * s, 4.5 * s, 'rgba(255,255,255,0.35)');
  poly(ctx, [[it.x - 13 * s, it.y + 6 * s], [it.x + 13 * s, it.y + 6 * s], [it.x + 7 * s, it.y - 20 * s], [it.x - 7 * s, it.y - 20 * s]], it.c);
  rect(ctx, it.x - 10.5 * s, it.y - 8 * s, 21 * s, 7 * s, '#fdf6e9');
  circle(ctx, it.x, it.y - 26 * s, 5 * s, it.c2 || '#33424f');
}

function paintTree(ctx, it) {
  const s = it.s;
  poly(ctx, [[it.x - 7 * s, it.y], [it.x + 7 * s, it.y], [it.x + 4 * s, it.y - 52 * s], [it.x - 4 * s, it.y - 52 * s]], '#7a5236');
  circle(ctx, it.x, it.y - 86 * s, 40 * s, it.c);
  circle(ctx, it.x - 34 * s, it.y - 62 * s, 28 * s, it.c);
  circle(ctx, it.x + 34 * s, it.y - 62 * s, 28 * s, it.c);
  circle(ctx, it.x - 12 * s, it.y - 100 * s, 24 * s, it.c2 || it.c);
  const fruit = it.fruit ?? 0;
  const spots = [[-24, -78], [14, -96], [30, -58], [-6, -64], [-38, -52], [6, -118], [42, -80], [-18, -104]];
  for (let i = 0; i < Math.min(fruit, spots.length); i++) {
    circle(ctx, it.x + spots[i][0] * s, it.y + spots[i][1] * s, 5.5 * s, it.fruitColor || '#d64541');
  }
}

function paintLamp(ctx, it) {
  const s = it.s;
  stroke(ctx, [[it.x, it.y], [it.x, it.y - 86 * s]], '#33424f', 5 * s);
  stroke(ctx, [[it.x, it.y - 86 * s], [it.x + 20 * s, it.y - 92 * s]], '#33424f', 4.5 * s);
  if (it.lit) circle(ctx, it.x + 22 * s, it.y - 84 * s, 26 * s, 'rgba(255,201,92,0.35)');
  poly(ctx, [[it.x + 12 * s, it.y - 92 * s], [it.x + 32 * s, it.y - 92 * s], [it.x + 27 * s, it.y - 76 * s], [it.x + 17 * s, it.y - 76 * s]], it.lit ? '#ffd968' : '#9fb6c4');
}

function paintStall(ctx, it) {
  const s = it.s;
  const w = 150 * s;
  const x = it.x - w / 2;
  // Counter and legs.
  rect(ctx, x + 6 * s, it.y - 52 * s, w - 12 * s, 52 * s, '#a97e5c');
  rect(ctx, x, it.y - 60 * s, w, 10 * s, '#8a6a52');
  // Goods: rows of round produce in two colours.
  const rows = it.rows ?? 2;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < 7; i++) {
      const gx = x + 18 * s + i * 19 * s;
      const gy = it.y - 68 * s - r * 15 * s;
      circle(ctx, gx, gy, 8.5 * s, (i + r) % 2 ? it.c2 : it.c);
      circle(ctx, gx - 2.5 * s, gy - 3 * s, 2.6 * s, 'rgba(255,255,255,0.45)');
    }
  }
  // Posts and a striped awning with a scalloped valance.
  stroke(ctx, [[x + 8 * s, it.y], [x + 8 * s, it.y - 128 * s]], '#7a5c40', 5 * s);
  stroke(ctx, [[x + w - 8 * s, it.y], [x + w - 8 * s, it.y - 128 * s]], '#7a5c40', 5 * s);
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 * s + (i * (w + 16 * s)) / stripes;
    const sw = (w + 16 * s) / stripes;
    poly(ctx, [[sx, it.y - 104 * s], [sx + sw, it.y - 104 * s], [sx + sw - 7 * s, it.y - 140 * s], [sx + 7 * s, it.y - 140 * s]], i % 2 ? '#fdf6e9' : it.awning);
    ctx.beginPath();
    ctx.arc(sx + sw / 2, it.y - 104 * s, sw / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? '#fdf6e9' : it.awning;
    ctx.fill();
  }
}

function paintFlower(ctx, it) {
  const s = it.s;
  stroke(ctx, [[it.x, it.y], [it.x + 3 * s, it.y - 30 * s]], '#3e7d46', 3.5 * s);
  ellipse(ctx, it.x - 7 * s, it.y - 14 * s, 8 * s, 3.6 * s, '#4c9957', -0.6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, it.x + 3 * s + Math.cos(a) * 9 * s, it.y - 38 * s + Math.sin(a) * 9 * s, 7.5 * s, 5 * s, it.c, a);
  }
  circle(ctx, it.x + 3 * s, it.y - 38 * s, 5.5 * s, it.c2 || '#f2b33b');
}

function paintButterfly(ctx, it) {
  const s = it.s;
  const f = it.flip ? -1 : 1;
  ellipse(ctx, it.x - 11 * s * f, it.y - 6 * s, 12 * s, 8 * s, it.c, -0.55 * f);
  ellipse(ctx, it.x + 11 * s * f, it.y - 6 * s, 12 * s, 8 * s, it.c, 0.55 * f);
  ellipse(ctx, it.x - 9 * s * f, it.y + 6 * s, 9 * s, 6 * s, it.c2 || it.c, 0.5 * f);
  ellipse(ctx, it.x + 9 * s * f, it.y + 6 * s, 9 * s, 6 * s, it.c2 || it.c, -0.5 * f);
  ellipse(ctx, it.x, it.y, 3.4 * s, 11 * s, '#33424f');
  stroke(ctx, [[it.x, it.y - 10 * s], [it.x - 8 * s, it.y - 19 * s]], '#33424f', 2 * s);
  stroke(ctx, [[it.x, it.y - 10 * s], [it.x + 8 * s, it.y - 19 * s]], '#33424f', 2 * s);
}

function paintBee(ctx, it) {
  const s = it.s;
  ellipse(ctx, it.x - 4 * s, it.y - 10 * s, 9 * s, 5.5 * s, 'rgba(230,244,255,0.85)', -0.5);
  ellipse(ctx, it.x + 7 * s, it.y - 10 * s, 9 * s, 5.5 * s, 'rgba(230,244,255,0.85)', 0.5);
  ellipse(ctx, it.x, it.y, 13 * s, 9.5 * s, '#f2b33b');
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(it.x, it.y, 13 * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.clip();
  rect(ctx, it.x - 5 * s, it.y - 10 * s, 4.5 * s, 20 * s, '#33424f');
  rect(ctx, it.x + 3 * s, it.y - 10 * s, 4.5 * s, 20 * s, '#33424f');
  ctx.restore();
  circle(ctx, it.x + 10 * s, it.y - 2 * s, 1.8 * s, '#33424f');
}

function paintFence(ctx, it) {
  const s = it.s;
  const n = it.n ?? 6;
  const gap = it.gap ?? -1;
  rect(ctx, it.x, it.y - 34 * s, n * 26 * s, 6 * s, '#a97e5c');
  rect(ctx, it.x, it.y - 16 * s, n * 26 * s, 6 * s, '#a97e5c');
  for (let i = 0; i < n; i++) {
    if (i === gap) continue;
    const px = it.x + i * 26 * s + 4 * s;
    poly(ctx, [[px, it.y], [px + 16 * s, it.y], [px + 16 * s, it.y - 44 * s], [px + 8 * s, it.y - 54 * s], [px, it.y - 44 * s]], it.c);
  }
}

function paintPumpkin(ctx, it) {
  const s = it.s;
  ellipse(ctx, it.x, it.y - 16 * s, 24 * s, 17 * s, it.c);
  ctx.strokeStyle = 'rgba(150,70,20,0.55)';
  ctx.lineWidth = 2.6 * s;
  for (const dx of [-13, -6, 6, 13]) {
    ctx.beginPath();
    ctx.ellipse(it.x + dx * s, it.y - 16 * s, 7 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  poly(ctx, [[it.x - 3 * s, it.y - 32 * s], [it.x + 4 * s, it.y - 32 * s], [it.x + 7 * s, it.y - 42 * s], [it.x + 1 * s, it.y - 42 * s]], '#3e7d46');
}

function paintWateringCan(ctx, it) {
  const s = it.s;
  roundRect(ctx, it.x - 20 * s, it.y - 34 * s, 40 * s, 34 * s, 6 * s, it.c);
  poly(ctx, [[it.x - 20 * s, it.y - 26 * s], [it.x - 44 * s, it.y - 44 * s], [it.x - 38 * s, it.y - 50 * s], [it.x - 16 * s, it.y - 34 * s]], it.c);
  ellipse(ctx, it.x - 42 * s, it.y - 48 * s, 8 * s, 5 * s, it.c2 || it.c, -0.7);
  ctx.strokeStyle = it.c;
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.arc(it.x + 22 * s, it.y - 20 * s, 13 * s, -1.2, 1.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(it.x, it.y - 34 * s, 14 * s, Math.PI, 0);
  ctx.stroke();
}

function paintSign(ctx, it) {
  const s = it.s;
  stroke(ctx, [[it.x, it.y], [it.x, it.y - 62 * s]], '#7a5c40', 5 * s);
  roundRect(ctx, it.x - 52 * s, it.y - 104 * s, 104 * s, 44 * s, 7 * s, it.c);
  ctx.strokeStyle = 'rgba(90,58,32,0.5)';
  ctx.lineWidth = 2.5 * s;
  ctx.strokeRect(it.x - 47 * s, it.y - 99 * s, 94 * s, 34 * s);
  ctx.fillStyle = it.c2 || '#fdf6e9';
  ctx.font = `800 ${21 * s}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(it.text || 'MARKET', it.x, it.y - 81 * s);
}

function paintObservatory(ctx, it) {
  const s = it.s;
  const w = 150 * s;
  const x = it.x - w / 2;
  rect(ctx, x, it.y - 92 * s, w, 92 * s, it.c);
  rect(ctx, x - 6 * s, it.y - 100 * s, w + 12 * s, 10 * s, it.c2);
  // The dome, with its shutter slit open to the sky.
  ctx.beginPath();
  ctx.arc(it.x, it.y - 100 * s, 62 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = it.dome;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(it.x, it.y - 100 * s, 62 * s, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  rect(ctx, it.x + 8 * s, it.y - 168 * s, 22 * s, 74 * s, '#16222f');
  ctx.restore();
  // Telescope poking through the slit.
  ctx.save();
  ctx.translate(it.x + 19 * s, it.y - 128 * s);
  ctx.rotate(it.angle ?? -0.62);
  roundRect(ctx, -8 * s, -58 * s, 16 * s, 62 * s, 6 * s, '#c8d4de');
  rect(ctx, -10 * s, -64 * s, 20 * s, 12 * s, '#e9a13b');
  ctx.restore();
  // Door and lit windows.
  roundRect(ctx, it.x - 14 * s, it.y - 52 * s, 28 * s, 52 * s, 12 * s, '#33424f');
  const wins = [[x + 18 * s, it.y - 74 * s], [x + w - 40 * s, it.y - 74 * s], [x + 18 * s, it.y - 40 * s]];
  const lit = it.litWindows ?? 2;
  wins.forEach(([wx, wy], i) => {
    rect(ctx, wx, wy, 22 * s, 22 * s, i < lit ? '#ffd968' : '#41586b');
    stroke(ctx, [[wx + 11 * s, wy], [wx + 11 * s, wy + 22 * s]], '#33424f', 2.4 * s);
  });
}

function paintOwl(ctx, it) {
  const s = it.s;
  ellipse(ctx, it.x, it.y - 20 * s, 17 * s, 22 * s, it.c);
  ellipse(ctx, it.x, it.y - 14 * s, 11 * s, 14 * s, '#e8dcc4');
  poly(ctx, [[it.x - 15 * s, it.y - 36 * s], [it.x - 6 * s, it.y - 44 * s], [it.x - 3 * s, it.y - 34 * s]], it.c);
  poly(ctx, [[it.x + 15 * s, it.y - 36 * s], [it.x + 6 * s, it.y - 44 * s], [it.x + 3 * s, it.y - 34 * s]], it.c);
  circle(ctx, it.x - 7 * s, it.y - 30 * s, 6.5 * s, '#fdf6e9');
  circle(ctx, it.x + 7 * s, it.y - 30 * s, 6.5 * s, '#fdf6e9');
  const open = it.eyesOpen !== false;
  if (open) {
    circle(ctx, it.x - 7 * s, it.y - 30 * s, 3.2 * s, '#22303c');
    circle(ctx, it.x + 7 * s, it.y - 30 * s, 3.2 * s, '#22303c');
  } else {
    stroke(ctx, [[it.x - 11 * s, it.y - 30 * s], [it.x - 3 * s, it.y - 30 * s]], '#22303c', 2.4 * s);
    stroke(ctx, [[it.x + 3 * s, it.y - 30 * s], [it.x + 11 * s, it.y - 30 * s]], '#22303c', 2.4 * s);
  }
  poly(ctx, [[it.x - 3.5 * s, it.y - 23 * s], [it.x + 3.5 * s, it.y - 23 * s], [it.x, it.y - 17 * s]], '#e9a13b');
}

function paintPlanet(ctx, it) {
  const s = it.s;
  circle(ctx, it.x, it.y, 20 * s, it.c);
  ellipse(ctx, it.x - 6 * s, it.y - 6 * s, 13 * s, 6 * s, 'rgba(255,255,255,0.28)', -0.4);
  if (it.ring) {
    ctx.strokeStyle = it.c2 || '#e9c98a';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.ellipse(it.x, it.y + 3 * s, 36 * s, 10 * s, -0.28, 0.15 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(it.x, it.y + 3 * s, 36 * s, 10 * s, -0.28, 1.1 * Math.PI, 1.92 * Math.PI);
    ctx.stroke();
  }
}

function paintComet(ctx, it) {
  const s = it.s;
  const tail = ctx.createLinearGradient(it.x, it.y, it.x - 96 * s, it.y + 44 * s);
  tail.addColorStop(0, 'rgba(190,230,255,0.95)');
  tail.addColorStop(1, 'rgba(190,230,255,0)');
  poly(ctx, [[it.x, it.y - 7 * s], [it.x - 104 * s, it.y + 34 * s], [it.x - 88 * s, it.y + 58 * s], [it.x + 4 * s, it.y + 8 * s]], tail);
  circle(ctx, it.x, it.y, 9 * s, '#eaf6ff');
  circle(ctx, it.x, it.y, 16 * s, 'rgba(190,230,255,0.35)');
}

function paintConstellation(ctx, it) {
  const pts = it.points;
  ctx.strokeStyle = 'rgba(200,220,255,0.55)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [x, y] of pts) {
    circle(ctx, x, y, 4.6, 'rgba(255,233,184,0.35)');
    circle(ctx, x, y, 2.6, '#ffe9b8');
  }
}

function paintFireflies(ctx, it) {
  const n = it.n ?? 6;
  const spots = [[0, 0], [34, -18], [64, 4], [22, 22], [88, -26], [52, 30], [110, 8], [12, -34]];
  for (let i = 0; i < Math.min(n, spots.length); i++) {
    const x = it.x + spots[i][0] * it.s;
    const y = it.y + spots[i][1] * it.s;
    circle(ctx, x, y, 7 * it.s, 'rgba(255,224,130,0.32)');
    circle(ctx, x, y, 2.6 * it.s, '#ffe082');
  }
}

function paintTent(ctx, it) {
  const s = it.s;
  poly(ctx, [[it.x - 58 * s, it.y], [it.x + 58 * s, it.y], [it.x, it.y - 78 * s]], it.c);
  poly(ctx, [[it.x - 20 * s, it.y], [it.x + 20 * s, it.y], [it.x, it.y - 52 * s]], it.lit ? '#ffd968' : '#33424f');
  stroke(ctx, [[it.x, it.y - 78 * s], [it.x, it.y - 96 * s]], '#7a5c40', 3.5 * s);
  poly(ctx, [[it.x, it.y - 96 * s], [it.x, it.y - 84 * s], [it.x + 20 * s, it.y - 90 * s]], it.c2 || '#d96f32');
}

function paintBunting(ctx, it) {
  // A string of pennants sagging between two points.
  const [x1, y1] = [it.x, it.y];
  const [x2, y2] = [it.x2, it.y2];
  const sag = it.sag ?? 34;
  ctx.strokeStyle = 'rgba(51,66,79,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  const colors = it.colors || ['#d96f32', '#1f7a72', '#e9a13b', '#d64541', '#4a7fb5'];
  const n = it.n ?? 9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], colors[i % colors.length]);
  }
}

const PAINTERS = {
  sun: paintSun,
  moon: paintMoon,
  cloud: paintCloud,
  gull: paintGull,
  lighthouse: paintLighthouse,
  house: paintHouse,
  boat: paintBoat,
  rowboat: paintRowboat,
  crate: paintCrate,
  barrel: paintBarrel,
  flagpole: paintFlagpole,
  fish: paintFish,
  buoy: paintBuoy,
  tree: paintTree,
  lamp: paintLamp,
  stall: paintStall,
  flower: paintFlower,
  butterfly: paintButterfly,
  bee: paintBee,
  fence: paintFence,
  pumpkin: paintPumpkin,
  wateringCan: paintWateringCan,
  sign: paintSign,
  observatory: paintObservatory,
  owl: paintOwl,
  planet: paintPlanet,
  comet: paintComet,
  constellation: paintConstellation,
  fireflies: paintFireflies,
  tent: paintTent,
  bunting: paintBunting,
};

// Paint one whole picture: background, then items back to front.
export function paintScene(ctx, scene, items) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  paintBackground(ctx, scene.bg);
  for (const item of items) {
    const painter = PAINTERS[item.kind];
    if (painter) painter(ctx, item);
  }
  ctx.restore();
}
