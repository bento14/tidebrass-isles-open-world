// render.js — Canvas 2D painting of the Tidebrass Isles: teal sea, sand
// rim, biome zones, causeway roads, chunky outlined landmarks, Mara and
// her brass cart and skiff, all with cast shadows so the world has depth
// and every silhouette still reads when the screenshot is shrunk small.
// One job: draw the world. State and rules live in main.js, geography
// in world.js, HUD in hud.js.

import { WORLD, LANDMARKS, NODES, EDGES, RIVER, BRIDGES, LAKE, coastY } from './world.js';

const INK = '#22303c';
const SHADOW = 'rgba(46,26,71,0.28)';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}
function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = SHADOW;
  ellipse(ctx, x + rx * 0.35, y + ry * 0.4, rx, ry);
  ctx.fill();
}
function label(ctx, text, x, y, size = 34) {
  ctx.font = `700 ${size}px Georgia, serif`;
  const w = ctx.measureText(text).width + 30;
  ctx.fillStyle = 'rgba(24,38,44,0.88)';
  rr(ctx, x - w / 2, y - size * 0.78, w, size * 1.5, size * 0.55);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffe9bd';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 2);
}

// --- terrain -------------------------------------------------------------
function drawSeaAndIsland(ctx, state, view) {
  const sea = ctx.createLinearGradient(0, -400, 0, WORLD.height + 400);
  sea.addColorStop(0, '#12808e');
  sea.addColorStop(0.55, '#0d6a80');
  sea.addColorStop(1, '#084a66');
  ctx.fillStyle = sea;
  ctx.fillRect(view.cx - view.w / view.zoom, view.cy - view.h / view.zoom,
    view.w / view.zoom * 2, view.h / view.zoom * 2);
  // Wave flecks on the open sea, drifting with time.
  ctx.strokeStyle = 'rgba(200,240,245,0.5)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = ((i * 613) % 3600) - 200 + Math.sin(state.t * 0.7 + i) * 14;
    const y = 2060 + ((i * 271) % 520);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 34, y - 10, x + 68, y);
    ctx.stroke();
  }
  // Island: sand rim, then grass, with a soft cliff edge on the south.
  ctx.fillStyle = '#e8c47c';
  rr(ctx, -60, -60, WORLD.width + 120, WORLD.height - 140, 260);
  ctx.fill();
  ctx.fillStyle = '#f4dc9e';
  rr(ctx, -25, -25, WORLD.width + 50, WORLD.height - 175, 230);
  ctx.fill();
  const grass = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grass.addColorStop(0, '#8fce54');
  grass.addColorStop(0.6, '#74bd4a');
  grass.addColorStop(1, '#5da843');
  ctx.fillStyle = grass;
  rr(ctx, 30, 30, WORLD.width - 60, WORLD.height - 290, 200);
  ctx.fill();
  // Biome patches: dry highland east, deep green west, meadow centre.
  const patches = [
    [2550, 700, 620, 430, 'rgba(214,178,94,0.55)'],
    [620, 760, 560, 520, 'rgba(46,125,60,0.35)'],
    [1450, 1250, 700, 520, 'rgba(170,220,110,0.35)'],
    [2680, 1850, 520, 340, 'rgba(240,190,80,0.4)'],
    [520, 1780, 460, 330, 'rgba(244,220,158,0.5)'],
  ];
  for (const [x, y, rx, ry, color] of patches) {
    ctx.fillStyle = color;
    ellipse(ctx, x, y, rx, ry);
    ctx.fill();
  }
  // Amber Farms patchwork fields.
  const fieldColors = ['#e9b949', '#d98e32', '#a8c256', '#e5cf6b', '#c96f2e', '#8fbf4d'];
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(2380 + (i % 3) * 300, 1720 + Math.floor(i / 3) * 210);
    ctx.rotate(-0.06 + i * 0.02);
    ctx.fillStyle = fieldColors[i];
    rr(ctx, -135, -88, 270, 176, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,20,0.35)';
    ctx.lineWidth = 4;
    for (let r = -60; r <= 60; r += 30) {
      ctx.beginPath(); ctx.moveTo(-125, r); ctx.lineTo(125, r); ctx.stroke();
    }
    ctx.restore();
  }
  // Southern beach foam line where grass meets the sea.
  ctx.strokeStyle = 'rgba(255,248,220,0.9)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  for (let x = -40; x <= WORLD.width + 40; x += 60) {
    const y = coastY(x) + 26;
    if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawWater(ctx, state) {
  // Mirror Lagoon with a pale sand lip and sparkle.
  ctx.fillStyle = '#f4dc9e';
  ellipse(ctx, LAKE.x, LAKE.y, LAKE.rx + 34, LAKE.ry + 30);
  ctx.fill();
  const lag = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 70, 60, LAKE.x, LAKE.y, LAKE.rx);
  lag.addColorStop(0, '#6fd3e7');
  lag.addColorStop(1, '#1b8fb5');
  ctx.fillStyle = lag;
  ellipse(ctx, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = LAKE.x - 240 + (i % 4) * 150 + Math.sin(state.t + i * 2) * 10;
    const y = LAKE.y - 110 + Math.floor(i / 4) * 100;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 62, y); ctx.stroke();
  }
  // River: sand banks, teal water, white centre dashes flowing south.
  const traceRiver = () => {
    ctx.beginPath();
    RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#f4dc9e';
  ctx.lineWidth = 150;
  traceRiver(); ctx.stroke();
  ctx.strokeStyle = '#1b9bbd';
  ctx.lineWidth = 116;
  traceRiver(); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,248,255,0.8)';
  ctx.lineWidth = 7;
  ctx.setLineDash([46, 64]);
  ctx.lineDashOffset = -state.t * 90;
  traceRiver(); ctx.stroke();
  ctx.setLineDash([]);
}

function drawRoads(ctx) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const trace = () => {
    ctx.beginPath();
    for (const [a, b] of EDGES) {
      ctx.moveTo(NODES[a][0], NODES[a][1]);
      ctx.lineTo(NODES[b][0], NODES[b][1]);
    }
  };
  ctx.strokeStyle = 'rgba(120,84,40,0.55)';
  ctx.lineWidth = 66;
  trace(); ctx.stroke();
  ctx.strokeStyle = '#eed9a8';
  ctx.lineWidth = 54;
  trace(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,252,240,0.85)';
  ctx.lineWidth = 6;
  ctx.setLineDash([34, 40]);
  trace(); ctx.stroke();
  ctx.setLineDash([]);
  // Wooden bridges over the river, planks and rails.
  for (const [bx, by] of BRIDGES) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(by < 1200 ? 0.1 : -0.06);
    shadow(ctx, 0, 26, 150, 40);
    ctx.fillStyle = '#8a5a33';
    rr(ctx, -155, -52, 310, 104, 14); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,36,16,0.6)';
    ctx.lineWidth = 5;
    for (let x = -130; x <= 130; x += 37) {
      ctx.beginPath(); ctx.moveTo(x, -48); ctx.lineTo(x, 48); ctx.stroke();
    }
    ctx.fillStyle = '#6e4525';
    rr(ctx, -155, -62, 310, 16, 8); ctx.fill();
    rr(ctx, -155, 46, 310, 16, 8); ctx.fill();
    ctx.restore();
  }
}

// The delivery route: thick gold chevrons marching toward the target,
// dark underlay first so it survives any terrain and any shrink.
function drawRoute(ctx, state) {
  if (!state.route || state.route.length < 2) return;
  const pts = state.route;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const trace = () => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  };
  ctx.strokeStyle = 'rgba(70,40,8,0.75)';
  ctx.lineWidth = 30;
  trace(); ctx.stroke();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 20;
  ctx.setLineDash([4, 44]);
  ctx.lineDashOffset = -state.t * 130;
  trace(); ctx.stroke();
  ctx.setLineDash([]);
  // Chevron arrowheads along the route, pointing the way to travel.
  ctx.fillStyle = '#ffcf3f';
  ctx.strokeStyle = 'rgba(70,40,8,0.9)';
  ctx.lineWidth = 4;
  let carry = (state.t * 160) % 190;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 1) continue;
    const ang = Math.atan2(by - ay, bx - ax);
    for (let d = carry; d < len; d += 190) {
      const x = ax + Math.cos(ang) * d, y = ay + Math.sin(ang) * d;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(30, 0); ctx.lineTo(-20, -24); ctx.lineTo(-6, 0); ctx.lineTo(-20, 24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    carry = (carry + len) % 190;
  }
  // Destination: a pillar of light and a huge bouncing star — the one
  // thing that must read even in the smallest contact-sheet cell.
  const [tx, ty] = state.targetPos;
  const beam = ctx.createLinearGradient(0, ty - 560, 0, ty);
  beam.addColorStop(0, 'rgba(255,205,60,0)');
  beam.addColorStop(1, 'rgba(255,205,60,0.5)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(tx - 54, ty);
  ctx.lineTo(tx - 20, ty - 560);
  ctx.lineTo(tx + 20, ty - 560);
  ctx.lineTo(tx + 54, ty);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,180,0,0.9)';
  ctx.lineWidth = 8;
  ellipse(ctx, tx, ty + 8, 92 + Math.sin(state.t * 4) * 12, 34);
  ctx.stroke();
  const bob = Math.sin(state.t * 3.2) * 16;
  drawStar(ctx, tx, ty - 150 + bob, 74, '#ffcf3f');
}
function drawStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
}

// --- vegetation ----------------------------------------------------------
function drawTree(ctx, tree, t) {
  const s = tree.s;
  shadow(ctx, tree.x, tree.y + 8, 44 * s, 15 * s);
  if (tree.kind === 'palm') {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 15 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tree.x, tree.y + 10);
    ctx.quadraticCurveTo(tree.x + 16 * s, tree.y - 55 * s, tree.x + 34 * s, tree.y - 105 * s);
    ctx.stroke();
    const topX = tree.x + 34 * s, topY = tree.y - 108 * s;
    ctx.strokeStyle = tree.hue > 0.5 ? '#35b558' : '#27995e';
    ctx.lineWidth = 13 * s;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.95 + Math.sin(t * 1.4 + tree.x) * 0.04;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(
        topX + Math.cos(a) * 62 * s, topY + Math.sin(a) * 52 * s - 16 * s,
        topX + Math.cos(a) * 96 * s, topY + Math.sin(a) * 78 * s + 22 * s);
      ctx.stroke();
    }
    ctx.fillStyle = '#e4572e';
    ellipse(ctx, topX - 12 * s, topY + 14 * s, 11 * s, 11 * s); ctx.fill();
    ellipse(ctx, topX + 13 * s, topY + 16 * s, 11 * s, 11 * s); ctx.fill();
  } else {
    ctx.fillStyle = '#7a4a26';
    rr(ctx, tree.x - 9 * s, tree.y - 26 * s, 18 * s, 34 * s, 6); ctx.fill();
    const greens = ['#1e6b3a', '#27854a', '#35a35c'];
    for (let i = 0; i < 3; i++) {
      const w = (88 - i * 22) * s, top = tree.y - (150 - i * 42) * s;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(tree.x, top);
      ctx.lineTo(tree.x + w / 2, top + 86 * s);
      ctx.lineTo(tree.x - w / 2, top + 86 * s);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(18,50,30,0.55)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
}

// --- buildings & landmarks ----------------------------------------------
function house(ctx, x, y, w, h, wall, roof) {
  shadow(ctx, x, y + h * 0.42, w * 0.62, h * 0.2);
  ctx.fillStyle = wall;
  rr(ctx, x - w / 2, y - h / 2, w, h, 8); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 16, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 - h * 0.62);
  ctx.lineTo(x + w / 2 + 16, y - h / 2 + 6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5d3a1a';
  rr(ctx, x - 15, y + h / 2 - 52, 30, 52, 6); ctx.fill();
  ctx.fillStyle = '#ffe29a';
  rr(ctx, x - w / 2 + 18, y - 18, 30, 30, 5); ctx.fill();
  rr(ctx, x + w / 2 - 48, y - 18, 30, 30, 5); ctx.fill();
}
function beaconTower(ctx, x, y, lit, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 66, 62, 18);
  ctx.fillStyle = '#8d6e4a';
  ctx.beginPath();
  ctx.moveTo(-40, 70); ctx.lineTo(-24, -70); ctx.lineTo(24, -70); ctx.lineTo(40, 70);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#c9973f';
  rr(ctx, -36, -104, 72, 40, 10); ctx.fill(); ctx.stroke();
  const glow = lit ? 0.75 + Math.sin(t * 3) * 0.25 : 0.18;
  const halo = ctx.createRadialGradient(0, -84, 4, 0, -84, 92);
  halo.addColorStop(0, `rgba(255,214,90,${glow})`);
  halo.addColorStop(1, 'rgba(255,214,90,0)');
  ctx.fillStyle = halo;
  ellipse(ctx, 0, -84, 92, 92); ctx.fill();
  ctx.fillStyle = lit ? '#ffd65a' : '#9aa5a1';
  ellipse(ctx, 0, -84, 21, 21); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}

function drawLandmark(ctx, place, state) {
  const { x, y, kind } = place;
  const lit = state.litBeacons.has(place.id);
  if (kind === 'harbor') {
    house(ctx, x - 150, y - 40, 150, 120, '#fff3d6', '#e4572e');
    house(ctx, x + 30, y - 90, 170, 135, '#ffe8c2', '#177e89');
    house(ctx, x + 185, y - 10, 130, 105, '#fff3d6', '#c2185b');
    // Dock planks reaching into the sea.
    ctx.fillStyle = '#8a5a33';
    rr(ctx, x - 40, y + 120, 64, 230, 10); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    beaconTower(ctx, x - 265, y + 40, lit, state.t, 0.95);
  } else if (kind === 'lighthouse') {
    shadow(ctx, x, y + 150, 95, 26);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f6f1e3' : '#d63c2f';
      const wTop = 52 + i * 13, wBot = 65 + i * 13, top = y - 250 + i * 82;
      ctx.beginPath();
      ctx.moveTo(x - wTop, top); ctx.lineTo(x + wTop, top);
      ctx.lineTo(x + wBot, top + 82); ctx.lineTo(x - wBot, top + 82);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    }
    ctx.fillStyle = '#22303c';
    ctx.beginPath();
    ctx.moveTo(x - 66, y - 250); ctx.lineTo(x, y - 330); ctx.lineTo(x + 66, y - 250);
    ctx.closePath(); ctx.fill();
    const glow = lit ? 1 : 0.35;
    const halo = ctx.createRadialGradient(x, y - 228, 6, x, y - 228, 150);
    halo.addColorStop(0, `rgba(255,220,110,${0.85 * glow})`);
    halo.addColorStop(1, 'rgba(255,220,110,0)');
    ctx.fillStyle = halo;
    ellipse(ctx, x, y - 228, 150, 150); ctx.fill();
    ctx.fillStyle = '#ffd65a';
    ellipse(ctx, x, y - 228, 30, 30); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    house(ctx, x + 175, y + 60, 130, 100, '#fff3d6', '#177e89');
  } else if (kind === 'market') {
    const stalls = [
      [-190, -60, '#e4572e'], [-60, -130, '#177e89'], [80, -130, '#c2185b'],
      [200, -50, '#ef6c00'], [-130, 90, '#7a4f9d'], [130, 95, '#2e7d32'],
    ];
    for (const [dx, dy, color] of stalls) {
      shadow(ctx, x + dx, y + dy + 52, 78, 20);
      ctx.fillStyle = '#a9743f';
      rr(ctx, x + dx - 66, y + dy - 6, 132, 62, 8); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#fff6e0' : color;
        ctx.beginPath();
        ctx.moveTo(x + dx - 80 + i * 32, y + dy - 8);
        ctx.lineTo(x + dx - 64 + i * 32, y + dy - 74);
        ctx.lineTo(x + dx - 32 + i * 32, y + dy - 74);
        ctx.lineTo(x + dx - 48 + i * 32, y + dy - 8);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffb703';
      ellipse(ctx, x + dx - 34, y + dy + 22, 17, 15); ctx.fill();
      ctx.fillStyle = '#e4572e';
      ellipse(ctx, x + dx + 6, y + dy + 22, 17, 15); ctx.fill();
      ctx.fillStyle = '#35a35c';
      ellipse(ctx, x + dx + 44, y + dy + 22, 17, 15); ctx.fill();
    }
    // Central fountain.
    ctx.fillStyle = '#bfe9f2';
    ellipse(ctx, x, y + 10, 92, 58); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const dx of [-40, 0, 40]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 46);
      ctx.quadraticCurveTo(x + dx, y - 96, x + dx * 1.7, y - 6);
      ctx.stroke();
    }
    beaconTower(ctx, x + 300, y - 150, lit, state.t, 0.9);
  } else if (kind === 'palms') {
    for (const [dx, dy, s] of [[-150, 30, 1.5], [40, -70, 1.8], [190, 50, 1.35], [-30, 110, 1.2]])
      drawTree(ctx, { x: x + dx, y: y + dy, s, hue: 0.7, kind: 'palm' }, state.t);
    house(ctx, x - 230, y + 120, 120, 95, '#f7e3b0', '#b5651d');
  } else if (kind === 'peak') {
    shadow(ctx, x, y + 250, 330, 60);
    const rock = ctx.createLinearGradient(x - 330, y, x + 330, y);
    rock.addColorStop(0, '#6d4c5e');
    rock.addColorStop(0.5, '#8a5a6b');
    rock.addColorStop(1, '#54384a');
    ctx.fillStyle = rock;
    ctx.beginPath();
    ctx.moveTo(x - 350, y + 260);
    ctx.lineTo(x - 90, y - 210);
    ctx.lineTo(x + 90, y - 210);
    ctx.lineTo(x + 350, y + 260);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,220,0.85)';
    ctx.beginPath();
    ctx.moveTo(x - 90, y - 210); ctx.lineTo(x + 90, y - 210);
    ctx.lineTo(x + 150, y - 90); ctx.lineTo(x + 40, y - 140);
    ctx.lineTo(x - 30, y - 80); ctx.lineTo(x - 140, y - 120);
    ctx.closePath(); ctx.fill();
    // Glowing brass seams down the cone.
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 11; ctx.lineCap = 'round';
    for (const dx of [-150, -50, 60, 160]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 0.35, y - 130);
      ctx.quadraticCurveTo(x + dx * 0.8, y + 30, x + dx * 1.25, y + 215);
      ctx.stroke();
    }
    beaconTower(ctx, x, y - 235, lit, state.t, 1.15);
  } else if (kind === 'camp') {
    const tents = [[-170, 20, '#e4572e'], [0, -60, '#177e89'], [175, 25, '#ef6c00']];
    for (const [dx, dy, color] of tents) {
      shadow(ctx, x + dx, y + dy + 66, 92, 22);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy - 105);
      ctx.lineTo(x + dx + 96, y + dy + 68);
      ctx.lineTo(x + dx - 96, y + dy + 68);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#3a2a1a';
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy - 6);
      ctx.lineTo(x + dx + 34, y + dy + 68);
      ctx.lineTo(x + dx - 34, y + dy + 68);
      ctx.closePath(); ctx.fill();
    }
    // Campfire with rising sparks.
    ctx.fillStyle = '#ff8c1a';
    ellipse(ctx, x, y + 105, 34, 26 + Math.sin(state.t * 9) * 6); ctx.fill();
    ctx.fillStyle = '#ffd65a';
    ellipse(ctx, x, y + 112, 18, 15); ctx.fill();
  } else if (kind === 'ruins') {
    shadow(ctx, x, y + 90, 260, 42);
    ctx.fillStyle = '#cfc4ae';
    ellipse(ctx, x, y + 70, 270, 74); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    const cols = [[-210, 190], [-120, 265], [-25, 300], [75, 235], [170, 160], [245, 105]];
    for (const [dx, h] of cols) {
      ctx.fillStyle = '#e8dfc8';
      rr(ctx, x + dx - 27, y + 60 - h, 54, h, 8); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#b8a888';
      rr(ctx, x + dx - 38, y + 48 - h, 76, 26, 6); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#e8dfc8';
    rr(ctx, x - 160, y - 275, 330, 40, 8); ctx.fill();
    ctx.strokeStyle = INK; ctx.stroke();
  } else if (kind === 'windmill') {
    shadow(ctx, x, y + 150, 105, 26);
    ctx.fillStyle = '#f6ecd4';
    ctx.beginPath();
    ctx.moveTo(x - 62, y + 150); ctx.lineTo(x - 40, y - 130);
    ctx.lineTo(x + 40, y - 130); ctx.lineTo(x + 62, y + 150);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#c2185b';
    ctx.beginPath();
    ctx.moveTo(x - 72, y - 128); ctx.lineTo(x, y - 205); ctx.lineTo(x + 72, y - 128);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.translate(x, y - 118);
    ctx.rotate(state.t * 0.55);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fff6e0';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(26, -46); ctx.lineTo(30, -185); ctx.lineTo(-6, -185);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#5d3a1a';
    ellipse(ctx, x, y - 118, 20, 20); ctx.fill();
    beaconTower(ctx, x + 215, y + 60, lit, state.t, 0.9);
  } else if (kind === 'farms') {
    house(ctx, x - 60, y - 150, 190, 140, '#b23a2e', '#7a241c');
    house(ctx, x + 190, y - 60, 130, 100, '#fff3d6', '#e4572e');
    // Hay bales.
    for (const [dx, dy] of [[-230, 60], [60, 130], [250, 90]]) {
      shadow(ctx, x + dx, y + dy + 30, 52, 15);
      ctx.fillStyle = '#e9c44a';
      ellipse(ctx, x + dx, y + dy, 50, 42); ctx.fill();
      ctx.strokeStyle = '#a97b16'; ctx.lineWidth = 5; ctx.stroke();
      ellipse(ctx, x + dx, y + dy, 26, 21); ctx.stroke();
    }
  }
  // Lagoon gets its label over the water; others above the landmark.
  const labelY = kind === 'lagoon' ? y - 6 : y - (kind === 'peak' ? 430 : kind === 'lighthouse' ? 400 : 235);
  label(ctx, place.name, x, labelY, 36);
}

// --- people & vehicles ---------------------------------------------------
export function drawPerson(ctx, x, y, coat, phase, moving, name, isPlayer) {
  const s = isPlayer ? 1.55 : 1.05;
  const bob = moving ? Math.abs(Math.sin(phase)) * 9 * s : Math.sin(phase) * 2.5;
  shadow(ctx, x, y + 8, 40 * s, 13 * s);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(s, s);
  // Legs mid-stride.
  ctx.strokeStyle = '#33424f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  const stride = moving ? Math.sin(phase) * 20 : 8;
  ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(-8 - stride, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -34); ctx.lineTo(10 + stride, 2); ctx.stroke();
  // Coat body with a belt, arms swinging.
  ctx.fillStyle = coat;
  rr(ctx, -27, -88, 54, 62, 20); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.fillStyle = '#5d3a1a';
  rr(ctx, -27, -44, 54, 11, 4); ctx.fill();
  ctx.strokeStyle = coat;
  ctx.lineWidth = 14;
  const swing = moving ? Math.sin(phase) * 17 : 5;
  ctx.beginPath(); ctx.moveTo(-25, -78); ctx.lineTo(-38, -40 + swing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(25, -78); ctx.lineTo(38, -40 - swing); ctx.stroke();
  // Head, hair cap, and Mara's red scarf streaming behind her.
  ctx.fillStyle = '#f2c49b';
  ellipse(ctx, 0, -112, 27, 29); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.fillStyle = isPlayer ? '#274156' : '#4a3520';
  ctx.beginPath();
  ctx.ellipse(0, -126, 28, 18, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ellipse(ctx, -9, -110, 3.6, 4.6); ctx.fill();
  ellipse(ctx, 10, -110, 3.6, 4.6); ctx.fill();
  if (isPlayer) {
    ctx.fillStyle = '#d63c2f';
    ctx.beginPath();
    ctx.moveTo(-24, -92);
    ctx.quadraticCurveTo(-78, -84 + Math.sin(phase * 0.7) * 9, -96, -52);
    ctx.quadraticCurveTo(-58, -58, -22, -70);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    rr(ctx, -26, -96, 52, 17, 8); ctx.fill(); ctx.stroke();
    // The parcel she is carrying, big enough to read as cargo.
    ctx.fillStyle = '#c9973f';
    rr(ctx, 22, -66, 40, 34, 6); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#7a4a00';
    ctx.beginPath(); ctx.moveTo(42, -66); ctx.lineTo(42, -32); ctx.stroke();
  }
  ctx.restore();
  if (name) label(ctx, name, x, y - 185 * s, isPlayer ? 38 : 30);
}

function drawCart(ctx, cart, state, driver) {
  ctx.save();
  ctx.translate(cart.x, cart.y);
  shadow(ctx, 10, 46, 118, 30);
  ctx.rotate(cart.angle);
  // Brass boiler body, chimney with smoke, big spoked wheels.
  ctx.fillStyle = '#8a5a33';
  rr(ctx, -95, -38, 150, 76, 16); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  const brass = ctx.createLinearGradient(0, -52, 0, 40);
  brass.addColorStop(0, '#e8b84b');
  brass.addColorStop(1, '#a97b16');
  ctx.fillStyle = brass;
  rr(ctx, 28, -52, 96, 88, 34); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#33424f';
  rr(ctx, 78, -104, 30, 62, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d63c2f';
  rr(ctx, -95, -58, 66, 26, 10); ctx.fill(); ctx.stroke();
  for (const [wx, wy, wr] of [[-58, 46, 40], [72, 50, 34]]) {
    ctx.fillStyle = '#5d3a1a';
    ellipse(ctx, wx, wy, wr, wr); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#e8c47c'; ctx.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      const a = cart.wheel + (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * wr * 0.85, wy - Math.sin(a) * wr * 0.85);
      ctx.lineTo(wx + Math.cos(a) * wr * 0.85, wy + Math.sin(a) * wr * 0.85);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9973f';
    ellipse(ctx, wx, wy, 11, 11); ctx.fill();
  }
  ctx.restore();
  // Smoke puffs from the chimney, in world space.
  const cxp = cart.x + Math.cos(cart.angle) * 93 - Math.sin(cart.angle) * -104;
  const cyp = cart.y + Math.sin(cart.angle) * 93 + Math.cos(cart.angle) * -104;
  for (let i = 0; i < 5; i++) {
    const age = (state.t * 0.55 + i / 5) % 1;
    ctx.fillStyle = `rgba(245,248,250,${0.75 * (1 - age)})`;
    ellipse(ctx, cxp - age * 70, cyp - age * 120, 17 + age * 34, 15 + age * 28);
    ctx.fill();
  }
  if (driver) drawPerson(ctx, cart.x - 18, cart.y - 58, '#177e89', state.player.phase, false, 'Mara · Beacon-keeper', true);
}

function drawSkiff(ctx, skiff, state, sailor) {
  ctx.save();
  ctx.translate(skiff.x, skiff.y);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ellipse(ctx, 0, 34, 128, 30); ctx.fill();
  ctx.rotate(skiff.angle);
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(-105, -34); ctx.lineTo(70, -40); ctx.lineTo(125, 0);
  ctx.lineTo(70, 42); ctx.lineTo(-105, 36); ctx.lineTo(-128, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#a9743f';
  rr(ctx, -92, -26, 150, 52, 14); ctx.fill();
  // Mast and a big coral sail with a brass sun.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(6, -215); ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.moveTo(14, -208); ctx.lineTo(14, -24); ctx.lineTo(112, -24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#e4572e';
  ellipse(ctx, 46, -92, 27, 27); ctx.fill();
  ctx.fillStyle = '#ffd65a';
  ellipse(ctx, 46, -92, 15, 15); ctx.fill();
  ctx.fillStyle = '#d63c2f';
  ctx.beginPath();
  ctx.moveTo(6, -215); ctx.lineTo(58, -200); ctx.lineTo(6, -184);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (sailor) drawPerson(ctx, skiff.x - 52, skiff.y - 26, '#177e89', state.player.phase, false, 'Mara · Beacon-keeper', true);
}

// --- sky life ------------------------------------------------------------
function drawSkyLife(ctx, state) {
  // A striped balloon drifting over the island: horizon landmark.
  const bx = 900 + Math.sin(state.t * 0.05) * 500 + state.t * 6 % 900;
  const by = 330 + Math.sin(state.t * 0.4) * 26;
  ctx.save();
  ctx.translate(bx % 3400 - 100, by);
  const stripes = ['#d63c2f', '#fff6e0', '#177e89', '#fff6e0', '#e4572e'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = stripes[i];
    ctx.beginPath();
    ctx.ellipse(0, 0, 86 - Math.abs(i - 2) * 22, 96, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ellipse(ctx, 0, 0, 86, 96); ctx.stroke();
  ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-44, 78); ctx.lineTo(-30, 128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, 78); ctx.lineTo(30, 128); ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  rr(ctx, -36, 126, 72, 44, 8); ctx.fill();
  ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
  // Gulls.
  ctx.strokeStyle = 'rgba(34,48,60,0.8)';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 479 + state.t * 55) % 3500) - 150;
    const y = 240 + (i % 3) * 130 + Math.sin(state.t * 2 + i * 2) * 16;
    const flap = Math.sin(state.t * 7 + i * 1.7) * 13;
    ctx.beginPath();
    ctx.moveTo(x - 30, y + flap);
    ctx.quadraticCurveTo(x - 10, y - 12, x, y);
    ctx.quadraticCurveTo(x + 10, y - 12, x + 30, y + flap);
    ctx.stroke();
  }
  // Two sailboats on the southern sea.
  for (const [sx, sy, flip] of [[1250, 2260, 1], [2550, 2320, -1]]) {
    ctx.save();
    ctx.translate(sx + Math.sin(state.t * 0.3 + sx) * 24, sy);
    ctx.scale(flip, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ellipse(ctx, 0, 26, 92, 20); ctx.fill();
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.moveTo(-78, 0); ctx.lineTo(78, 0); ctx.lineTo(48, 34); ctx.lineTo(-48, 34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.moveTo(0, -148); ctx.lineTo(0, -8); ctx.lineTo(72, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.moveTo(-6, -132); ctx.lineTo(-6, -8); ctx.lineTo(-58, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

// --- main draw -----------------------------------------------------------
export function drawWorld(ctx, state, view) {
  ctx.save();
  ctx.translate(view.w / 2, view.h / 2);
  ctx.scale(view.zoom, view.zoom);
  ctx.translate(-view.cx, -view.cy);
  drawSeaAndIsland(ctx, state, view);
  drawWater(ctx, state);
  drawRoads(ctx);
  // Golden shells to collect, spinning and glinting.
  for (const shell of state.shells) {
    if (shell.taken) continue;
    const pulse = 1 + Math.sin(state.t * 3 + shell.spin) * 0.16;
    ctx.save();
    ctx.translate(shell.x, shell.y);
    ctx.scale(pulse, pulse);
    shadow(ctx, 0, 16, 26, 9);
    ctx.fillStyle = '#c9a0ff';
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.lineTo(24, 0); ctx.lineTo(0, 34); ctx.lineTo(-24, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5e35b1'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ellipse(ctx, -7, -12, 7, 10); ctx.fill();
    ctx.restore();
  }
  for (const tree of state.trees) drawTree(ctx, tree, state.t);
  for (const place of LANDMARKS) if (place.kind !== 'lagoon') drawLandmark(ctx, place, state);
  drawLandmark(ctx, LANDMARKS.find((p) => p.kind === 'lagoon'), state);
  drawRoute(ctx, state); // route + star above landmarks: never occluded
  for (const npc of state.npcs)
    drawPerson(ctx, npc.x, npc.y, npc.coat, npc.phase, npc.moving, npc.name, false);
  // Dust and splash particles.
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.r, p.r * 0.72);
    ctx.fill();
  }
  drawCart(ctx, state.cart, state, state.mode === 'cart');
  drawSkiff(ctx, state.skiff, state, state.mode === 'skiff');
  if (state.mode === 'foot')
    drawPerson(ctx, state.player.x, state.player.y, '#177e89',
      state.player.phase, state.player.moving, 'Mara · Beacon-keeper', true);
  drawSkyLife(ctx, state);
  ctx.restore();

  // Dusk wash + lighthouse beam + lit windows glow, in screen space.
  if (state.dusk > 0.02) {
    ctx.fillStyle = `rgba(24,18,58,${state.dusk * 0.42})`;
    ctx.fillRect(0, 0, view.w, view.h);
    const warm = ctx.createLinearGradient(0, view.h * 0.35, 0, view.h);
    warm.addColorStop(0, 'rgba(255,140,60,0)');
    warm.addColorStop(1, `rgba(255,120,50,${state.dusk * 0.22})`);
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  if (state.dusk > 0.25 && state.litBeacons.has('light')) {
    const lx = view.w / 2 + (300 - view.cx) * view.zoom;
    const ly = view.h / 2 + (1970 - 228 - view.cy) * view.zoom;
    const ang = Math.sin(state.t * 0.45) * 0.7 + 0.5;
    const beam = ctx.createLinearGradient(lx, ly, lx + Math.cos(ang) * 900, ly + Math.sin(ang) * 900);
    beam.addColorStop(0, 'rgba(255,226,130,0.55)');
    beam.addColorStop(1, 'rgba(255,226,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.cos(ang - 0.09) * 950, ly + Math.sin(ang - 0.09) * 950);
    ctx.lineTo(lx + Math.cos(ang + 0.09) * 950, ly + Math.sin(ang + 0.09) * 950);
    ctx.closePath(); ctx.fill();
  }
}
