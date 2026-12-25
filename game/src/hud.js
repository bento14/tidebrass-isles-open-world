// hud.js — quest card, beacon pips, minimap, full island chart, prompts
// and banners. Everything is drawn big: the HUD must still tell the
// story (task, route, map) when the screenshot is shrunk to a thumbnail.
// One job: screen-space information. World painting is render.js.

import { WORLD, LANDMARKS, NODES, EDGES, RIVER, LAKE, stopName, BEACONS } from './world.js';

const PANEL = 'rgba(18,36,42,0.9)';
const GOLD = '#ffd65a';
const CREAM = '#fff3d6';

function panel(ctx, x, y, w, h, r = 18) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,90,0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}
function text(ctx, str, x, y, size, color = CREAM, bold = false, align = 'left') {
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
const clock = (sec) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

function drawTitleCard(ctx, state) {
  panel(ctx, 18, 18, 430, 118);
  text(ctx, 'TIDEBRASS ISLES', 40, 52, 37, GOLD, true);
  text(ctx, `◆ ${state.shellsGot}/24 shells   ● ${state.coins} coins   ◷ ${clock(state.elapsed)}`,
    40, 94, 24);
  // Five beacon pips: lit ones glow gold, dark ones wait grey.
  BEACONS.forEach((beacon, i) => {
    const x = 356 + i * 0; // pips ride under the title instead
    void x;
    const px = 40 + i * 34, py = 122;
    const lit = state.litBeacons.has(beacon.id);
    ctx.fillStyle = lit ? GOLD : 'rgba(200,210,215,0.35)';
    ctx.beginPath();
    ctx.moveTo(px, py - 11); ctx.lineTo(px + 9, py + 8); ctx.lineTo(px - 9, py + 8);
    ctx.closePath(); ctx.fill();
  });
  text(ctx, `${state.litBeacons.size}/5 beacons lit`, 222, 122, 21, '#ffe9bd');
}

function drawQuestCard(ctx, state, view) {
  const w = 470, x = view.w - w - 18;
  panel(ctx, x, 18, w, 132);
  if (!state.quest) {
    text(ctx, 'ALL BEACONS LIT', x + 26, 58, 25, GOLD, true);
    text(ctx, 'The isles shine again, Mara!', x + 26, 104, 30, CREAM, true);
    return;
  }
  const dist = Math.round(Math.hypot(
    state.player.x - state.targetPos[0], state.player.y - state.targetPos[1]) / 10);
  text(ctx, `DELIVERY ${state.questIndex + 1} OF 6`, x + 26, 48, 23, GOLD, true);
  const verb = state.stage === 'pickup' ? 'Pick up' : 'Deliver';
  text(ctx, `${verb} ${state.quest.cargo}`, x + 26, 90, 36, '#ffffff', true);
  const where = stopName(state.stage === 'pickup' ? state.quest.from : state.quest.to);
  text(ctx, `→ ${where} · ${dist} m · pays ${state.quest.pay} coins`, x + 26, 128, 25, '#ffe9bd');
}

function drawControls(ctx, state, view) {
  const w = 560, y = view.h - 96;
  panel(ctx, 18, y, w, 78);
  text(ctx, 'WASD move · Shift sprint · E cart / skiff · M map', 40, y + 27, 25, CREAM, true);
  if (state.mode === 'foot') {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.roundRect(40, y + 50, 330, 15, 7); ctx.fill();
    ctx.fillStyle = '#7ee787';
    ctx.beginPath(); ctx.roundRect(40, y + 50, 330 * state.stamina, 15, 7); ctx.fill();
    text(ctx, 'stamina', 386, y + 58, 21, '#cfe8d8');
  } else {
    const kmh = Math.abs(Math.round(state.speed * 0.11));
    const what = state.mode === 'cart' ? 'brass cart' : 'skiff';
    text(ctx, `${what} · ${kmh} km/h`, 40, y + 58, 24, GOLD, true);
  }
}

// Shared chart painting for minimap and full map: coloured island, sea,
// lagoon, river, roads, gold route, destination star, player ring.
function drawChart(ctx, state, x, y, w, h, detailed) {
  const sx = w / (WORLD.width + 520), sy = h / (WORLD.height + 390);
  const px = (wx) => x + (wx + 260) * sx, py = (wy) => y + (wy + 195) * sy;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#12808e');
  sea.addColorStop(1, '#084a66');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f4dc9e';
  ctx.beginPath(); ctx.roundRect(px(-25), py(-25), (WORLD.width + 50) * sx, (WORLD.height - 175) * sy, 40 * sx * 4); ctx.fill();
  ctx.fillStyle = detailed ? '#7cc24e' : '#74bd4a';
  ctx.beginPath(); ctx.roundRect(px(30), py(30), (WORLD.width - 60) * sx, (WORLD.height - 290) * sy, 34 * sx * 4); ctx.fill();
  if (detailed) {
    const zones = [
      [2550, 700, 620, 430, 'rgba(214,178,94,0.65)'],
      [620, 760, 560, 520, 'rgba(46,125,60,0.45)'],
      [2680, 1850, 520, 340, 'rgba(240,190,80,0.55)'],
      [520, 1780, 460, 330, 'rgba(244,220,158,0.6)'],
    ];
    for (const [zx, zy, rx, ry, color] of zones) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(px(zx), py(zy), rx * sx, ry * sy, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Brass Peak cone + lagoon + river.
  ctx.fillStyle = '#7a4c5e';
  ctx.beginPath();
  ctx.moveTo(px(2200), py(800)); ctx.lineTo(px(2550), py(300)); ctx.lineTo(px(2900), py(800));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd65a';
  ctx.beginPath(); ctx.ellipse(px(2550), py(330), 34 * sx * 3, 16 * sy * 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#35b6d9';
  ctx.beginPath(); ctx.ellipse(px(LAKE.x), py(LAKE.y), LAKE.rx * sx, LAKE.ry * sy, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1b9bbd';
  ctx.lineWidth = Math.max(3, 90 * sx);
  ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => (i ? ctx.lineTo(px(rx), py(ry)) : ctx.moveTo(px(rx), py(ry))));
  ctx.stroke();
  // Roads.
  ctx.strokeStyle = '#f2e2b2';
  ctx.lineWidth = Math.max(2.5, 44 * sx);
  ctx.beginPath();
  for (const [a, b] of EDGES) {
    ctx.moveTo(px(NODES[a][0]), py(NODES[a][1]));
    ctx.lineTo(px(NODES[b][0]), py(NODES[b][1]));
  }
  ctx.stroke();
  // Gold route + destination star.
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = Math.max(3.5, 30 * sx);
    ctx.setLineDash([2, Math.max(7, 46 * sx)]);
    ctx.beginPath();
    state.route.forEach(([rx, ry], i) => (i ? ctx.lineTo(px(rx), py(ry)) : ctx.moveTo(px(rx), py(ry))));
    ctx.stroke();
    ctx.setLineDash([]);
    const [tx, ty] = state.targetPos;
    ctx.save();
    ctx.translate(px(tx), py(ty));
    const r = detailed ? 26 : 17;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffcf3f'; ctx.fill();
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }
  // Landmark dots; lit beacons glow.
  for (const place of LANDMARKS) {
    const lit = state.litBeacons.has(place.id);
    if (place.beacon && lit) {
      ctx.fillStyle = 'rgba(255,214,90,0.45)';
      ctx.beginPath(); ctx.arc(px(place.x), py(place.y), detailed ? 26 : 15, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = place.beacon ? (lit ? GOLD : '#d8dee2') : '#fff6e0';
    ctx.beginPath(); ctx.arc(px(place.x), py(place.y), detailed ? 10 : 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#22303c'; ctx.lineWidth = 2; ctx.stroke();
    if (detailed)
      text(ctx, place.name, px(place.x), py(place.y) - 26, 25, '#1d3320', true, 'center');
  }
  // Player ring with white core.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = detailed ? 6 : 4.5;
  ctx.beginPath(); ctx.arc(px(state.player.x), py(state.player.y), detailed ? 17 : 12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d63c2f';
  ctx.beginPath(); ctx.arc(px(state.player.x), py(state.player.y), detailed ? 9 : 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.strokeStyle = 'rgba(255,214,90,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawMinimap(ctx, state, view) {
  const w = 330, h = 248, x = view.w - w - 18, y = view.h - h - 18;
  text(ctx, 'M — island chart', x + w - 6, y - 24, 23, '#ffffff', true, 'right');
  drawChart(ctx, state, x, y, w, h, false);
}

function drawFullMap(ctx, state, view) {
  ctx.fillStyle = 'rgba(10,24,30,0.72)';
  ctx.fillRect(0, 0, view.w, view.h);
  const w = Math.min(view.w - 110, (view.h - 200) * 4 / 3), h = w * 0.75;
  const x = (view.w - w) / 2, y = (view.h - h) / 2 - 26;
  panel(ctx, x - 26, y - 78, w + 52, h + 156, 24);
  text(ctx, 'TIDEBRASS ISLES — beacon chart', view.w / 2, y - 42, 38, GOLD, true, 'center');
  drawChart(ctx, state, x, y, w, h, true);
  // Compass rose.
  const cxp = x + w - 64, cyp = y + 92;
  ctx.save();
  ctx.translate(cxp, cyp);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = i ? '#fff6e0' : '#d63c2f';
    ctx.beginPath();
    ctx.moveTo(0, -44); ctx.lineTo(11, 0); ctx.lineTo(-11, 0);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  text(ctx, 'N', cxp, cyp - 60, 26, '#ffffff', true, 'center');
  text(ctx, 'Gold route: your delivery · ★ destination · ▲ lit beacon · M or Esc to close',
    view.w / 2, y + h + 46, 26, CREAM, true, 'center');
}

export function drawHud(ctx, state, view) {
  drawTitleCard(ctx, state);
  drawQuestCard(ctx, state, view);
  drawControls(ctx, state, view);
  drawMinimap(ctx, state, view);
  // Context prompt, big pill low-centre.
  if (state.prompt && !state.mapOpen) {
    ctx.font = '700 34px Georgia, serif';
    const w = ctx.measureText(state.prompt).width + 64;
    panel(ctx, (view.w - w) / 2, view.h - 196, w, 68, 34);
    text(ctx, state.prompt, view.w / 2, view.h - 161, 34, '#ffffff', true, 'center');
  }
  // Discovery / delivery banner across the top centre.
  if (state.banner && state.t < state.bannerUntil && !state.mapOpen) {
    ctx.font = '700 35px Georgia, serif';
    const w = ctx.measureText(state.banner).width + 84;
    panel(ctx, (view.w - w) / 2, 158, w, 76, 20);
    text(ctx, state.banner, view.w / 2, 197, 35, GOLD, true, 'center');
  }
  if (state.mapOpen) drawFullMap(ctx, state, view);
  if (state.paused) {
    ctx.fillStyle = 'rgba(10,24,30,0.55)';
    ctx.fillRect(0, 0, view.w, view.h);
    text(ctx, 'PAUSED — P to sail on', view.w / 2, view.h / 2, 52, '#ffffff', true, 'center');
  }
}
