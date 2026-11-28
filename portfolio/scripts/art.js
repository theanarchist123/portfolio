// Original manga-ink artwork, drawn procedurally on <canvas>. Black ink on white so the site can
// tint it per theme (the WebGL layer maps darkness -> ink colour, CSS uses multiply blending).
// Run with: node scripts/render-art.mjs
const W = 2200;
const INK = "#0b0b0b";
let seed = 7;
const rnd = (a = 1, b = 0) => {
  seed = (seed * 16807) % 2147483647;
  return b + (seed / 2147483647) * (a - b);
};

function canvas(w, h, bg = "#fff") {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  return [c, g];
}

const bez = (p, t) => {
  const u = 1 - t;
  return [
    u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
    u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1],
  ];
};

/** Tapered brush stroke along a cubic bezier. width(t) gives half-width. */
function brush(g, pts, width, { color = INK, rough = 0, steps = 60 } = {}) {
  const L = [], R = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = bez(pts, Math.max(0, t - 0.01)), b = bez(pts, Math.min(1, t + 0.01)), p = bez(pts, t);
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    const w = Math.max(0, width(t));
    L.push([p[0] + nx * (w + rnd(rough, -rough)), p[1] + ny * (w + rnd(rough, -rough))]);
    R.push([p[0] - nx * (w + rnd(rough, -rough)), p[1] - ny * (w + rnd(rough, -rough))]);
  }
  g.beginPath(); g.moveTo(...L[0]);
  L.forEach((p) => g.lineTo(...p));
  R.reverse().forEach((p) => g.lineTo(...p));
  g.closePath(); g.fillStyle = color; g.fill();
}
const taper = (w) => (t) => w * Math.sin(Math.PI * Math.min(0.97, t * 0.9 + 0.07));
const spike = (w) => (t) => w * (1 - t);

function poly(g, pts, color = INK) {
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (p.length === 2) g.lineTo(...p);
    else g.bezierCurveTo(...p);
  }
  g.closePath(); g.fillStyle = color; g.fill();
}

function splatter(g, x, y, spread, n, max, color = INK) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = rnd(Math.PI * 2), r = Math.pow(rnd(), 1.6) * spread;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, rnd(max, 0.6), rnd(max * 0.6, 0.5), a, 0, 7);
    g.fill();
  }
}

/** Halftone dots, radius controlled by density(x,y) in 0..1 */
function halftone(g, box, cell, density, color = INK, angle = 0.4) {
  const [x0, y0, w, h] = box;
  const c = Math.cos(angle), s = Math.sin(angle), cx = x0 + w / 2, cy = y0 + h / 2, R = Math.hypot(w, h) / 2;
  g.fillStyle = color;
  for (let u = -R; u < R; u += cell)
    for (let v = -R; v < R; v += cell) {
      const x = cx + u * c - v * s, y = cy + u * s + v * c;
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) continue;
      const d = density(x, y);
      if (d <= 0.04) continue;
      g.beginPath(); g.arc(x, y, Math.sqrt(Math.min(1, d)) * cell * 0.62, 0, 7); g.fill();
    }
}

function radialLines(g, cx, cy, r0, r1, n, w, color = INK) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(0.04, -0.04);
    const s = r0 * rnd(1.35, 0.8);
    const th = rnd(w, w * 0.15) / r1;
    poly(g, [
      [cx + Math.cos(a) * s, cy + Math.sin(a) * s],
      [cx + Math.cos(a - th) * r1, cy + Math.sin(a - th) * r1],
      [cx + Math.cos(a + th) * r1, cy + Math.sin(a + th) * r1],
    ], color);
  }
}

function skyline(g, base, x0, x1, minH, maxH, { color = INK, windows = "#fff", density = 0.35 } = {}) {
  let x = x0;
  while (x < x1) {
    const bw = rnd(90, 28), bh = rnd(maxH, minH);
    g.fillStyle = color; g.fillRect(x, base - bh, bw, bh + 4);
    if (rnd() < 0.25) g.fillRect(x + bw * 0.45, base - bh - rnd(60, 12), 4, 62);
    if (rnd() < 0.3) g.fillRect(x + bw * 0.15, base - bh - 16, bw * 0.5, 18);
    g.fillStyle = windows;
    for (let wy = base - bh + 10; wy < base - 8; wy += 13)
      for (let wx = x + 6; wx < x + bw - 8; wx += 11) if (rnd() < density) g.fillRect(wx, wy, 4, 6);
    x += bw + rnd(7, -3);
  }
}

function cloud(g, cx, cy, w, h, fill, edge) {
  const blobs = [];
  for (let i = 0; i < 26; i++) {
    const t = rnd(1, -1);
    blobs.push([cx + t * w / 2, cy - (1 - t * t) * h * rnd(0.55, 0.1), (1 - Math.abs(t) * 0.7) * h * rnd(0.6, 0.28)]);
  }
  g.save();
  g.beginPath(); g.rect(cx - w, cy - h * 2, w * 2, h * 2 + 6); g.clip();
  if (edge) { g.fillStyle = edge; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.fill(); } }
  g.fillStyle = fill;
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.restore();
  brush(g, [[cx - w * 0.62, cy + 4], [cx - w * 0.2, cy - 4], [cx + w * 0.2, cy + 12], [cx + w * 0.66, cy + 2]], taper(5), { color: edge || INK });
}

function birds(g, n, x, y, sx, sy, s, color = INK) {
  for (let i = 0; i < n; i++) {
    const bx = x + rnd(sx, -sx), by = y + rnd(sy, -sy), k = s * rnd(1.4, 0.5);
    brush(g, [[bx - k, by - k * 0.1], [bx - k * 0.5, by - k * 0.55], [bx - k * 0.2, by - k * 0.15], [bx, by]], taper(k * 0.12), { color });
    brush(g, [[bx, by], [bx + k * 0.2, by - k * 0.3], [bx + k * 0.55, by - k * 0.65], [bx + k, by - k * 0.25]], taper(k * 0.12), { color });
  }
}

/**
 * A wind-blown figure seen from behind in a long coat. Original character.
 * (x, y) = top of head, s = scale (height ≈ 1000*s), wind > 0 blows to the right.
 */
function wanderer(g, x, y, s, { color = INK, rim = "#fff", wind = 1, scarf = true, glow = null } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const k = wind;
  if (glow) { g.shadowColor = glow; g.shadowBlur = 40; }

  // streaming coat tails (behind)
  for (let i = 0; i < 9; i++) {
    const sy = 340 + i * 38, len = rnd(560, 270) * k;
    brush(g, [[30, sy], [200 * k, sy + rnd(90, -20)], [len * 0.7, sy + rnd(60, -110)], [len, sy + rnd(110, -170)]], (t) => (62 - i * 3) * Math.pow(1 - t, 1.25), { color, rough: 2.5 });
  }
  // legs + boots
  poly(g, [[-78, 560], [-8, 570], [-26, 800], [-30, 955], [-12, 985], [-104, 992], [-92, 940], [-98, 790]], color);
  poly(g, [[10, 570], [82, 560], [104, 785], [102, 930], [150, 975], [56, 986], [48, 930], [34, 790]], color);
  // coat body
  poly(g, [
    [-52, 118],
    [-122, 134, -148, 170, -140, 212],
    [-132, 300, -96, 350, -86, 400],
    [-96, 520, -150, 640, -178, 742],
    [-112, 716, -96, 756, -70, 770],
    [-44, 726, -10, 724, 6, 748],
    [90, 790, 190, 735, 330 * k, 800],
    [250 * k, 690, 130, 560, 96, 400],
    [106, 340, 142, 280, 146, 210],
    [150, 160, 118, 132, 54, 118],
  ], color);
  // arms
  brush(g, [[-112, 160], [-176, 250], [-176, 350], [-190, 462]], (t) => 44 - 24 * t, { color });
  brush(g, [[112, 160], [186, 240], [158, 340], [208, 436]], (t) => 44 - 25 * t, { color });
  g.fillStyle = color;
  for (const [hx, hy] of [[-192, 480], [214, 452]]) { g.beginPath(); g.ellipse(hx, hy, 17, 28, hx < 0 ? 0.15 : -0.5, 0, 7); g.fill(); }
  // collar + neck
  poly(g, [[-64, 126], [-50, 62], [-12, 100], [4, 92], [20, 100], [58, 60], [70, 128]], color);
  g.fillRect(-24, 60, 50, 60);
  // head
  g.beginPath(); g.ellipse(2, 46, 52, 60, 0.04, 0, 7); g.fill();
  // spiky, wind-blown hair
  for (let i = 0; i < 70; i++) {
    const a = rnd(Math.PI * 1.95, Math.PI * 0.82);
    const bx = 2 + Math.cos(a) * 42, by = 40 + Math.sin(a) * 50;
    const len = rnd(105, 32);
    brush(g, [[bx, by], [bx + Math.cos(a) * len * 0.5 + 18 * k, by + Math.sin(a) * len * 0.5], [bx + Math.cos(a) * len * 0.8 + 52 * k, by + Math.sin(a) * len * 0.62 + rnd(18, -8)], [bx + Math.cos(a) * len + rnd(100, 40) * k, by + Math.sin(a) * len * 0.6 + rnd(36, -18)]], spike(rnd(17, 7)), { color, steps: 24 });
  }
  // long scarf ribbons
  if (scarf) {
    brush(g, [[20, 112], [250 * k, 20], [330 * k, -190], [760 * k, -150]], (t) => 30 * (1 - t) + 3 + Math.sin(t * 17) * 7 * (1 - t), { color, rough: 1.6, steps: 90 });
    brush(g, [[30, 122], [250 * k, 120], [430 * k, -70], [700 * k, 40]], (t) => 21 * (1 - t) + Math.sin(t * 21) * 5 * (1 - t), { color, rough: 1.6, steps: 90 });
  }
  g.shadowBlur = 0;
  // rim light: folds and seams
  if (rim) {
    const lines = [
      [[-4, 150], [8, 300], [-14, 520], [-60, 735]],
      [[-122, 176], [-130, 250], [-92, 320], [-76, 392]],
      [[-80, 410], [-40, 430], [30, 428], [92, 402]],
      [[40, 460], [100, 600], [180, 690], [280 * k, 772]],
      [[-44, 470], [-74, 560], [-112, 650], [-150, 718]],
      [[-142, 224], [-168, 300], [-172, 380], [-186, 440]],
      [[118, 178], [168, 250], [150, 320], [190, 408]],
      [[10, 440], [26, 560], [44, 640], [96, 728]],
    ];
    lines.forEach((l) => brush(g, l, taper(3.2), { color: rim }));
    for (let i = 0; i < 10; i++) {
      const sx = rnd(300, 60) * k, sy = rnd(720, 380);
      brush(g, [[sx, sy], [sx + 60 * k, sy + 8], [sx + 110 * k, sy - 6], [sx + rnd(200, 120) * k, sy - rnd(60, -10)]], taper(2), { color: rim });
    }
  }
  g.restore();
}

/* ── artworks ─────────────────────────────────────────────── */

function hero() {
  seed = 11;
  const [c, g] = canvas(W, 1505);
  // flying ink ribbons
  [[[1180, 470], [1480, 250], [1720, 300], [2240, 40]], [[1280, 560], [1640, 340], [1840, 380], [2260, 190]], [[1500, 260], [1700, 140], [1900, 130], [2110, 20]]]
    .forEach((p, i) => brush(g, p, taper(30 - i * 8), { rough: 3 }));
  for (let i = 0; i < 46; i++) {
    const x = rnd(2150, 1300), y = rnd(640, 60), l = rnd(150, 30);
    brush(g, [[x, y], [x + l * 0.4, y - l * 0.24], [x + l * 0.7, y - l * 0.3], [x + l, y - l * 0.52]], taper(rnd(12, 2)), { rough: 1.5 });
  }
  splatter(g, 1760, 360, 520, 240, 7);
  // distant city with fade
  skyline(g, 1440, 560, 1180, 40, 230, { color: "#8d8d8d" });
  skyline(g, 1470, 640, 2200, 30, 150);
  // rooftop ledge
  poly(g, [[700, 1505], [1180, 1420], [2200, 1330], [2200, 1505]]);
  for (let i = 0; i < 90; i++) {
    const x = rnd(2150, 880), y = rnd(1500, 1370);
    brush(g, [[x, y], [x + 60, y - 12], [x + 120, y - 16], [x + rnd(260, 120), y - rnd(34, 10)]], taper(rnd(3.5, 1)), { color: "#fff" });
  }
  wanderer(g, 1400, 345, 1.1, { wind: 1.05 });
  splatter(g, 1690, 1260, 380, 130, 9);
  return c;
}

function eyes() {
  seed = 23;
  const H = 943;
  const [c, g] = canvas(W, H, "#fff");
  // background speed hatching
  for (let y = 0; y < H; y += 13) { g.fillStyle = INK; g.fillRect(0, y, rnd(520, 120), 3); g.fillRect(W - rnd(520, 120), y + 6, 560, 3); }
  // face shadow masses
  poly(g, [[250, 0], [200, 300, 300, 640, 620, 943], [0, 943], [0, 0]]);
  poly(g, [[1950, 0], [2000, 300, 1900, 640, 1580, 943], [2200, 943], [2200, 0]]);
  poly(g, [[360, 0], [1840, 0], [1810, 190], [1500, 230, 1350, 300, 1100, 285], [850, 300, 700, 230, 390, 190]]);
  halftone(g, [300, 200, 1600, 330], 13, (x, y) => Math.max(0, 0.75 - (y - 200) / 260) * (0.5 + Math.abs(x - 1100) / 1500));

  const eye = (cx, dir) => {
    const cy = 455;
    const X = (v) => cx + v * dir;
    // eye white
    g.save();
    g.beginPath(); g.moveTo(X(-245), cy + 8);
    g.bezierCurveTo(X(-160), cy - 92, X(80), cy - 98, X(235), cy - 62);
    g.bezierCurveTo(X(170), cy + 48, X(-90), cy + 92, X(-245), cy + 8);
    g.fillStyle = "#fff"; g.fill(); g.clip();
    // iris
    const ix = X(-14), iy = cy - 14, R = 94;
    g.fillStyle = INK; g.beginPath(); g.arc(ix, iy, R, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(ix, iy, R - 12, 0, 7); g.fill();
    for (let i = 0; i < 150; i++) {
      const a = (i / 150) * Math.PI * 2, r0 = rnd(50, 30), r1 = rnd(R - 6, 60);
      g.strokeStyle = INK; g.lineWidth = rnd(3.4, 1);
      g.beginPath(); g.moveTo(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0); g.lineTo(ix + Math.cos(a) * r1, iy + Math.sin(a) * r1); g.stroke();
    }
    g.fillStyle = INK; g.beginPath(); g.arc(ix, iy, 34, 0, 7); g.fill();
    halftone(g, [ix - R, iy - R, R * 2, R], 8, (x, y) => (Math.hypot(x - ix, y - iy) < R ? Math.max(0, 1.2 - (y - (iy - R)) / 70) : 0));
    g.fillStyle = "#fff";
    g.beginPath(); g.ellipse(ix + 34, iy - 28, 23, 17, -0.5, 0, 7); g.fill();
    g.beginPath(); g.arc(ix - 38, iy + 36, 9, 0, 7); g.fill();
    g.restore();
    // lids
    brush(g, [[X(-275), cy + 26], [X(-170), cy - 118], [X(80), cy - 122], [X(285), cy - 96]], (t) => 7 + 27 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.1)));
    brush(g, [[X(-205), cy + 40], [X(-90), cy + 100], [X(80), cy + 76], [X(190), cy + 6]], taper(7));
    brush(g, [[X(-200), cy - 122], [X(-90), cy - 168], [X(90), cy - 168], [X(230), cy - 140]], taper(6));
    for (let i = 0; i < 9; i++) brush(g, [[X(140 + i * 15), cy - 96 + i * 2], [X(190 + i * 17), cy - 126], [X(220 + i * 17), cy - 128], [X(255 + i * 18), cy - 140 + i * 5]], spike(8));
    for (let i = 0; i < 16; i++) brush(g, [[X(-150 + i * 19), cy + 96 - Math.abs(i - 8) * 3], [X(-158 + i * 19), cy + 116], [X(-165 + i * 19), cy + 124], [X(-176 + i * 19), cy + 140]], spike(3));
    // brow: heavy, angled down to the nose
    brush(g, [[X(-300), cy - 150], [X(-130), cy - 238], [X(90), cy - 250], [X(330), cy - 318]], (t) => 6 + 26 * Math.sin(Math.PI * (t * 0.85 + 0.1)), { rough: 3 });
  };
  eye(725, 1); eye(1475, -1);
  // nose + mouth
  poly(g, [[1096, 640], [1070, 720], [1052, 755], [1100, 778], [1118, 760], [1104, 745]]);
  brush(g, [[1030, 900], [1070, 885], [1130, 888], [1180, 905]], taper(8));
  for (let i = 0; i < 26; i++) {
    const x = rnd(480, 360), y = rnd(700, 560);
    brush(g, [[x + i, y], [x + 40, y - 30], [x + 60, y - 45], [x + 90, y - 70]], taper(2.4));
    brush(g, [[W - x - i, y], [W - x - 40, y - 30], [W - x - 60, y - 45], [W - x - 90, y - 70]], taper(2.4));
  }
  // hair locks falling across the face
  const lock = (x, len, sway, w) => {
    const p = [[x, -30], [x + sway * 0.15, len * 0.4], [x + sway * 0.7, len * 0.75], [x + sway, len]];
    brush(g, p, spike(w), { rough: 1.5 });
    brush(g, [[x - w * 0.28, 10], [x + sway * 0.15 - w * 0.22, len * 0.4], [x + sway * 0.6 - w * 0.1, len * 0.68], [x + sway * 0.88, len * 0.88]], taper(w * 0.07), { color: "#fff" });
  };
  for (let i = 0; i < 24; i++) lock(300 + i * 70 + rnd(40, -40), rnd(330, 150), rnd(190, -190), rnd(62, 24));
  lock(1040, 640, -120, 70); lock(1150, 560, 150, 58); lock(900, 400, -260, 52); lock(1320, 390, 270, 50);
  for (let i = 0; i < 16; i++) { lock(rnd(430, -20), rnd(960, 420), rnd(160, -220), rnd(70, 22)); lock(rnd(2220, 1770), rnd(960, 420), rnd(220, -160), rnd(70, 22)); }
  for (let i = 0; i < 150; i++) {
    const x = rnd(1900, 300), l = rnd(430, 80), sw = rnd(200, -200);
    brush(g, [[x, -10], [x + sw * 0.2, l * 0.4], [x + sw * 0.7, l * 0.75], [x + sw, l]], spike(rnd(4.5, 1.2)), { steps: 30 });
  }
  return c;
}

function cliff() {
  seed = 31;
  const [c, g] = canvas(W, 1505, "#fff");
  g.fillStyle = "#9a9a9a"; g.fillRect(0, 0, W, 760);
  radialLines(g, 1150, 900, 620, 2100, 150, 13, INK);
  for (const [x, y, w, h] of [[420, 520, 900, 250], [1700, 430, 1050, 300], [1150, 730, 800, 170], [200, 850, 700, 160], [2050, 800, 620, 200]]) cloud(g, x, y, w, h, "#fff", "#555");
  halftone(g, [0, 520, W, 420], 15, (x, y) => ((y - 520) / 420) * 0.22);
  birds(g, 26, 600, 760, 320, 160, 26);
  g.fillStyle = "#fff"; g.fillRect(0, 1100, W, 405);
  skyline(g, 1190, 1180, 2200, 20, 130);
  g.fillStyle = INK; g.fillRect(0, 1186, W, 7);
  for (let i = 0; i < 90; i++) { const y = rnd(1500, 1205), x = rnd(2100, 0); brush(g, [[x, y], [x + 80, y + 2], [x + 160, y - 2], [x + rnd(420, 120), y]], taper(rnd(4, 1))); }
  poly(g, [[0, 1505], [0, 1300], [320, 1250], [560, 1170], [1010, 1150], [1250, 1200], [1180, 1290], [1420, 1505]]);
  for (let i = 0; i < 70; i++) { const x = rnd(1100, 60), y = rnd(1470, 1220); brush(g, [[x, y], [x + 40, y + 20], [x + 80, y + 50], [x + rnd(190, 80), y + rnd(90, 30)]], taper(rnd(3, 1)), { color: "#fff" }); }
  wanderer(g, 830, 700, 0.47, { wind: 1.1 });
  return c;
}

function dash() {
  seed = 41;
  const [c, g] = canvas(W, 1505, "#fff");
  radialLines(g, 1250, 700, 480, 2000, 190, 11);
  skyline(g, 1505, 0, 700, 200, 700, { color: "#7a7a7a" });
  for (let i = 0; i < 22; i++) brush(g, [[-40, 1300 + i * 10 - 260], [500, 1100 - i * 6], [700, 1050 - i * 3], [1200, rnd(1000, 700)]], taper(rnd(6, 1.5)));
  g.save(); g.translate(1230, 640); g.rotate(-0.12);
  const limb = (p, a, b) => brush(g, p, (t) => a + (b - a) * t);
  // far leg and arm (motion)
  limb([[-40, 160], [-200, 300], [-330, 300], [-520, 240]], 92, 34);
  limb([[40, -200], [-170, -160], [-250, -40], [-410, -60]], 56, 20);
  // torso
  poly(g, [[-60, -300], [180, -250, 190, -170, 150, -80], [90, 40, 110, 140, 120, 210], [-120, 220], [-110, 80, -170, -80, -150, -190]]);
  // near leg driving forward
  limb([[40, 170], [250, 190], [360, 250], [330, 420]], 100, 52);
  limb([[330, 420], [330, 520], [250, 620], [190, 710]], 52, 26);
  poly(g, [[200, 680], [330, 720], [340, 764], [150, 748]]);
  limb([[-520, 240], [-600, 220], [-650, 150], [-680, 60]], 34, 22);
  // near arm pumping
  limb([[100, -210], [300, -140], [330, -40], [300, 40]], 62, 34);
  limb([[300, 40], [300, -30], [400, -100], [470, -170]], 34, 22);
  g.beginPath(); g.arc(490, -190, 34, 0, 7); g.fillStyle = INK; g.fill();
  // head + hair streaming back
  g.beginPath(); g.ellipse(90, -390, 82, 94, 0.35, 0, 7); g.fill();
  for (let i = 0; i < 60; i++) { const y = rnd(-300, -490); brush(g, [[110, y], [-20, y - 40], [-140, y - rnd(40, -30)], [-rnd(420, 180), y - rnd(70, -80)]], spike(rnd(26, 6)), { steps: 24 }); }
  // jacket flaps + strap
  for (let i = 0; i < 12; i++) brush(g, [[-80, -60 + i * 22], [-300, -40 + i * 26], [-420, i * 20 - 120], [-rnd(820, 480), i * 30 - rnd(240, 20)]], (t) => (48 - i * 2) * (1 - t), { rough: 3 });
  brush(g, [[-80, -250], [30, -130], [60, -20], [100, 150]], taper(13), { color: "#fff" });
  [[[-130, -180], [-60, -60], [-100, 60], [-90, 190]], [[130, 190], [230, 220], [300, 250], [300, 400]], [[60, -300], [150, -250], [140, -160], [100, -60]]].forEach((l) => brush(g, l, taper(5), { color: "#fff" }));
  g.restore();
  splatter(g, 900, 1180, 480, 220, 12);
  return c;
}

function desk() {
  seed = 53;
  const [c, g] = canvas(W, 1505, "#0b0b0b");
  // tall window frames with night city
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 500;
    g.fillStyle = "#e9e9e9"; g.fillRect(x, 70, 430, 1060);
    halftone(g, [x, 70, 430, 760], 14, (px, py) => Math.max(0, 0.85 - (py - 70) / 760));
    g.save(); g.beginPath(); g.rect(x, 70, 430, 1060); g.clip();
    skyline(g, 1134, x - 20, x + 470, 120, 560, { density: 0.5 });
    g.restore();
    g.fillStyle = INK; g.fillRect(x + 212, 70, 12, 1060); g.fillRect(x, 420, 430, 10);
  }
  // desk
  g.fillStyle = INK; g.fillRect(0, 1190, W, 315);
  g.fillStyle = "#fff"; g.fillRect(0, 1182, W, 10);
  // monitors
  for (const [x, y, w, h] of [[1180, 860, 470, 290], [1680, 920, 330, 230]]) {
    g.fillStyle = "#fff"; g.fillRect(x - 8, y - 8, w + 16, h + 16);
    g.fillStyle = INK; g.fillRect(x, y, w, h);
    g.fillStyle = "#fff";
    for (let ly = y + 26; ly < y + h - 20; ly += 22) g.fillRect(x + 24 + (rnd() < 0.4 ? 34 : 0), ly, rnd(w * 0.7, 40), 6);
    g.fillStyle = INK; g.fillRect(x + w / 2 - 26, y + h + 8, 52, 40);
  }
  // seated figure, from behind
  wanderer(g, 800, 700, 0.78, { wind: 0.24, scarf: false, rim: "#fff" });
  poly(g, [[560, 1110], [1050, 1110], [1090, 1505], [520, 1505]]);
  brush(g, [[590, 1140], [700, 1118], [920, 1118], [1030, 1140]], taper(7), { color: "#fff" });
  // mug + cans
  for (const x of [480, 400, 330]) { g.fillStyle = "#fff"; g.fillRect(x, 1100, 50, 84); g.fillStyle = INK; g.fillRect(x + 6, 1112, 38, 60); }
  return c;
}

function field() {
  seed = 61;
  const [c, g] = canvas(W, 1505, "#2b2b2b");
  halftone(g, [0, 0, W, 900], 16, (x, y) => Math.max(0, 0.9 - y / 800), INK);
  for (const [x, y, w, h] of [[1500, 560, 1200, 330], [500, 700, 900, 220], [1900, 880, 800, 200], [1000, 900, 700, 130]]) cloud(g, x, y, w, h, "#8c8c8c", "#d8d8d8");
  halftone(g, [0, 500, W, 500], 12, (x, y) => 0.18);
  for (let i = 0; i < 1900; i++) {
    const x = rnd(2300, -100), y = rnd(1700, 1060), h = rnd(330, 70) * ((y - 900) / 700);
    brush(g, [[x, y], [x + 8, y - h * 0.4], [x + 30, y - h * 0.75], [x + rnd(150, 40), y - h]], spike(rnd(8, 2)), { steps: 12 });
  }
  g.fillStyle = INK; g.fillRect(0, 1380, W, 125);
  wanderer(g, 1560, 770, 0.5, { wind: 0.95, rim: null });
  birds(g, 12, 1200, 500, 300, 150, 22, INK);
  return c;
}

function aura() {
  seed = 71;
  const [c, g] = canvas(W, 1505, "#fff");
  const cx = 1350, cy = 760;
  for (let i = 0; i < 80; i++) {
    const a = rnd(Math.PI * 2), r = rnd(760, 260), sweep = rnd(2.2, 0.8);
    const P = (t, k) => [cx + Math.cos(a + sweep * t) * r * k, cy + Math.sin(a + sweep * t) * r * k * 0.95];
    brush(g, [P(0, 0.85), P(0.33, 1.14), P(0.66, 1.02), P(1, 0.76)], taper(rnd(26, 2)), { rough: 2.5 });
  }
  splatter(g, cx, cy, 820, 520, 9);
  g.fillStyle = "#fff";
  g.beginPath(); g.ellipse(cx + 20, 760, 250, 560, 0, 0, 7); g.globalAlpha = 0.72; g.fill(); g.globalAlpha = 1;
  wanderer(g, cx - 10, 300, 1.02, { wind: 0.55 });
  for (let i = 0; i < 60; i++) { const x = cx + rnd(420, -420); brush(g, [[x, 1520], [x + rnd(60, -60), 1380], [x + rnd(90, -90), 1260], [x + rnd(140, -140), rnd(1180, 940)]], spike(rnd(22, 5))); }
  return c;
}

function city() {
  seed = 83;
  const [c, g] = canvas(W, 1505, "#050505");
  const grd = g.createLinearGradient(0, 0, 0, 1000);
  grd.addColorStop(0, "#0c0c0c"); grd.addColorStop(0.75, "#5a5a5a"); grd.addColorStop(1, "#d0d0d0");
  g.fillStyle = grd; g.fillRect(0, 0, W, 1000);
  for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0.85, 0.15)})`; g.beginPath(); g.arc(rnd(W), rnd(540), rnd(2.4, 0.5), 0, 7); g.fill(); }
  // crescent moon
  g.fillStyle = "#f4f4f4"; g.beginPath(); g.arc(1180, 230, 84, 0, 7); g.fill();
  g.fillStyle = "#151515"; g.beginPath(); g.arc(1146, 204, 78, 0, 7); g.fill();
  for (let i = 0; i < 120; i++) {
    const y = rnd(900, 360), x = rnd(2300, 700), l = rnd(430, 90);
    brush(g, [[x, y], [x + l * 0.3, y - l * 0.1], [x + l * 0.7, y - l * 0.2], [x + l, y - l * 0.34]], taper(rnd(18, 3)), { color: y > 760 ? "#8e8e8e" : "#161616", rough: 2 });
  }
  const sun = g.createRadialGradient(1780, 1010, 10, 1780, 1010, 420);
  sun.addColorStop(0, "rgba(255,255,255,1)"); sun.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sun; g.fillRect(1300, 600, 900, 700);
  skyline(g, 1130, 0, W, 40, 200, { color: "#3c3c3c", windows: "#cfcfcf", density: 0.25 });
  skyline(g, 1320, 0, W, 60, 260, { color: "#1b1b1b", windows: "#e8e8e8", density: 0.16 });
  skyline(g, 1530, 0, W, 90, 300, { color: "#050505", windows: "#bdbdbd", density: 0.1 });
  const keep = seed;
  wanderer(g, 1030, 540, 0.9, { wind: -0.72, color: "#060606", rim: null, glow: "rgba(255,255,255,.75)" });
  seed = keep; // same random shapes again, drawn solid on top so only the outer halo glows
  wanderer(g, 1030, 540, 0.9, { wind: -0.72, color: "#060606", rim: "#8d8d8d" });
  poly(g, [[700, 1505], [830, 1400], [1280, 1385], [1460, 1505]], "#050505");
  return c;
}

/** Dry-brush slash. White background; the site recolours it with the accent. */
function slash() {
  seed = 97;
  const [c, g] = canvas(2200, 420, "#fff");
  g.clearRect(0, 0, 2200, 420); // transparent: used as a CSS mask
  brush(g, [[-20, 300], [600, 190], [1500, 150], [2230, 90]], (t) => 62 + 26 * Math.sin(t * 9) - 30 * t, { rough: 9, steps: 240 });
  for (let i = 0; i < 200; i++) {
    const t = rnd(1), p = bez([[-20, 300], [600, 190], [1500, 150], [2230, 90]], t), off = rnd(100, -100), l = rnd(430, 60);
    brush(g, [[p[0], p[1] + off], [p[0] + l * 0.3, p[1] + off - l * 0.04], [p[0] + l * 0.7, p[1] + off - l * 0.08], [p[0] + l, p[1] + off - l * 0.12]], taper(rnd(9, 1)), { rough: 2, steps: 24 });
  }
  g.globalCompositeOperation = "destination-out"; // dry-brush scratches
  for (let i = 0; i < 70; i++) {
    const x = rnd(2100, 0), y = 285 - x * 0.1 + rnd(46, -46);
    brush(g, [[x, y], [x + 90, y - 10], [x + 200, y - 18], [x + rnd(420, 200), y - 30]], taper(rnd(3.5, 0.8)), { color: "#fff" });
  }
  g.globalCompositeOperation = "source-over";
  splatter(g, 1850, 150, 330, 90, 8);
  return c;
}

window.ART = { hero, eyes, cliff, dash, desk, field, aura, city, slash };
