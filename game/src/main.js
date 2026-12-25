// main.js — game state machine and fixed-timestep loop for Tidebrass
// Isles. Modes: foot, cart, skiff (plus pause and chart overlays). Input
// arrives as named actions from input.js; drawing is render.js + hud.js;
// geography, quests and routing come from world.js. Mara the
// beacon-keeper crosses one big island on foot, by brass cart on the
// causeways, or by skiff on river, lagoon and sea, lighting five brass
// beacons delivery by delivery.

import { WORLD, QUESTS, LANDMARKS, stopPos, stopName, routeTo, isWater,
  onBridge, isBlockedLand, makeTrees, makeShells, makeNpcs } from './world.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';
import { held, tapped, mouse, bindInput, clearOneShots } from './input.js';
import { wakeAudio, sfxPickup, sfxDeliver, sfxShell, sfxHorn, sfxSplash, sfxBeacon } from './audio.js';

const canvas = document.getElementById('isles');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 800, cx: 1500, cy: 1100, zoom: 0.55 };
function fitCanvas() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  view.w = innerWidth; view.h = innerHeight;
}
addEventListener('resize', fitCanvas); fitCanvas();

const state = {};
function resetGame() {
  Object.assign(state, {
    t: 0, elapsed: 0, mode: 'foot', paused: false, mapOpen: false,
    player: { x: 1500, y: 1250, phase: 0, moving: false },
    cart: { x: 1660, y: 1345, angle: -0.5, wheel: 0 },
    skiff: { x: 620, y: 2110, angle: 0.2 },
    speed: 0, heading: -Math.PI / 2, stamina: 1,
    questIndex: 0, stage: 'pickup', coins: 25, shellsGot: 0,
    litBeacons: new Set(['harbor', 'wind']),
    discovered: new Set(['market']),
    trees: makeTrees(), shells: makeShells(), npcs: makeNpcs(),
    particles: [], waypoint: null, prompt: '', banner: '', bannerUntil: 0,
    dayPhase: 0.3, dusk: 0, route: [], targetPos: [0, 0], quest: QUESTS[0],
  });
  refreshQuest();
}
function refreshQuest() {
  state.quest = QUESTS[state.questIndex] || null;
  if (state.quest) {
    const id = state.stage === 'pickup' ? state.quest.from : state.quest.to;
    state.targetPos = stopPos(id);
    state.route = routeTo(state.player.x, state.player.y, state.targetPos[0], state.targetPos[1]);
  } else { state.route = []; }
}
function say(message, seconds = 3.6) {
  state.banner = message; state.bannerUntil = state.t + seconds;
}
function puff(x, y, n, color, spread = 52) {
  for (let i = 0; i < n; i++)
    state.particles.push({ x: x + (Math.random() - 0.5) * spread,
      y: y + (Math.random() - 0.5) * 20, r: 8 + Math.random() * 15,
      life: 0.7 + Math.random() * 0.6, color });
}

// Screenshot staging (?shot=cover|drive|map|sail): place Mara, the
// vehicles, the quest and the camera so each still shows the open world
// at its best. Ordinary play (no parameter) starts delivery 1.
function stageShot(name) {
  state.staged = true; // camera and vehicles hold still; smoke and route still move
  if (name === 'cover') {
    state.questIndex = 2; state.stage = 'deliver'; state.coins = 215; state.shellsGot = 8;
    state.shells.forEach((s, i) => { s.taken = i < 8; });
    state.litBeacons = new Set(['harbor', 'wind', 'market']);
    state.player.x = 1480; state.player.y = 1270; state.player.moving = true; state.player.phase = 0.9;
    state.cart.x = 1635; state.cart.y = 1360; state.cart.angle = -0.45;
    state.prompt = 'E — drive the brass cart';
    say('DISCOVERED: Coral Market  +50', 99);
    view.cx = 1660; view.cy = 1010; view.zoom = 0.44;
    state.elapsed = 274; refreshQuest();
  } else if (name === 'drive') {
    state.questIndex = 3; state.stage = 'deliver'; state.coins = 340; state.shellsGot = 12;
    state.litBeacons = new Set(['harbor', 'wind', 'market', 'peak']);
    state.mode = 'cart'; state.speed = 330; state.heading = 1.12;
    state.cart.x = 2535; state.cart.y = 1095; state.cart.angle = 1.12;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.prompt = 'E — hop off the cart';
    view.cx = 2380; view.cy = 1220; view.zoom = 0.66;
    state.elapsed = 431; refreshQuest();
    for (let i = 0; i < 18; i++)
      puff(state.cart.x - Math.cos(1.12) * (85 + i * 17),
        state.cart.y - Math.sin(1.12) * (85 + i * 17) + 34, 1, 'rgba(226,198,150,0.55)', 34);
  } else if (name === 'map') {
    state.questIndex = 4; state.stage = 'deliver'; state.coins = 475; state.shellsGot = 16;
    state.litBeacons = new Set(['harbor', 'wind', 'market', 'peak']);
    state.player.x = 2420; state.player.y = 1700;
    state.cart.x = 2310; state.cart.y = 1765; state.cart.angle = 0.3;
    view.cx = 2420; view.cy = 1650; view.zoom = 0.62;
    state.mapOpen = true; state.elapsed = 588; refreshQuest();
  } else if (name === 'sail') {
    state.questIndex = 5; state.stage = 'deliver'; state.coins = 640; state.shellsGot = 20;
    state.litBeacons = new Set(['harbor', 'wind', 'market', 'peak', 'light']);
    state.mode = 'skiff'; state.speed = 260; state.heading = 0.15;
    state.skiff.x = 880; state.skiff.y = 2190; state.skiff.angle = 0.15;
    state.player.x = state.skiff.x; state.player.y = state.skiff.y;
    state.cart.x = 640; state.cart.y = 1835; state.cart.angle = 0.5;
    state.prompt = 'E — step ashore';
    state.dayPhase = 0.8; view.cx = 800; view.cy = 1900; view.zoom = 0.55;
    state.elapsed = 742; refreshQuest();
    for (let i = 0; i < 14; i++)
      puff(state.skiff.x - Math.cos(0.15) * (80 + i * 20),
        state.skiff.y - Math.sin(0.15) * (80 + i * 20) + 22, 1, 'rgba(220,248,255,0.6)', 36);
  }
}

function tryMove(nx, ny, inVehicle) {
  const blocked = inVehicle === 'skiff'
    ? !isWater(nx, ny) && !onBridge(nx, ny)
    : isBlockedLand(nx, ny);
  if (!blocked) { state.player.x = nx; state.player.y = ny; return true; }
  if (!inVehicle || inVehicle === 'cart') { // slide along shores and the cone
    if (!isBlockedLand(nx, state.player.y)) { state.player.x = nx; return true; }
    if (!isBlockedLand(state.player.x, ny)) { state.player.y = ny; return true; }
  }
  return false;
}
function updateNpcs(dt) {
  for (const npc of state.npcs) {
    npc.phase += dt * (npc.moving ? 9 : 2);
    if (npc.wait > 0) { npc.wait -= dt; npc.moving = false; continue; }
    const dx = npc.tx - npc.x, dy = npc.ty - npc.y, d = Math.hypot(dx, dy);
    if (d < 16) {
      npc.wait = 1.5 + Math.random() * 3; npc.moving = false;
      npc.tx = npc.hx + (Math.random() - 0.5) * 460;
      npc.ty = npc.hy + (Math.random() - 0.5) * 320;
    } else {
      npc.moving = true;
      npc.x += (dx / d) * 66 * dt; npc.y += (dy / d) * 66 * dt;
    }
  }
}
function updateQuest() {
  if (!state.quest) return;
  const d = Math.hypot(state.player.x - state.targetPos[0], state.player.y - state.targetPos[1]);
  if (d > 105) return;
  if (state.stage === 'pickup') {
    state.stage = 'deliver'; sfxPickup();
    say(`Picked up ${state.quest.cargo} — deliver to ${stopName(state.quest.to)}!`);
  } else {
    state.coins += state.quest.pay; sfxDeliver();
    if (state.quest.lights && !state.litBeacons.has(state.quest.lights)) {
      state.litBeacons.add(state.quest.lights);
      sfxBeacon();
      say(`BEACON LIT at ${stopName(state.quest.lights)}!  +${state.quest.pay} coins`, 5);
    } else {
      say(`Delivered ${state.quest.cargo}! +${state.quest.pay} coins`);
    }
    state.questIndex += 1; state.stage = 'pickup';
    if (state.questIndex >= QUESTS.length)
      say('Every beacon lit — the Tidebrass Isles shine, Mara!', 7);
  }
  refreshQuest();
}
function updateDiscovery() {
  for (const place of LANDMARKS) {
    if (state.discovered.has(place.id)) continue;
    if (Math.hypot(state.player.x - place.x, state.player.y - place.y) < 300) {
      state.discovered.add(place.id);
      state.coins += 50;
      say(`DISCOVERED: ${place.name}  +50`, 4);
      sfxShell();
    }
  }
}
function update(dt) {
  state.t += dt;
  if (state.staged) { // screenshot staging: ambient life only, nothing drifts
    const sun = Math.sin(state.dayPhase * Math.PI * 2);
    state.dusk = Math.max(0, Math.min(1, 0.55 - sun * 0.85));
    clearOneShots(); return;
  }
  if (state.paused || state.mapOpen) { clearOneShots(); return; }
  state.elapsed += dt;
  state.dayPhase = (state.dayPhase + dt / 240) % 1; // a full day in four minutes
  const sun = Math.sin(state.dayPhase * Math.PI * 2);
  state.dusk = Math.max(0, Math.min(1, 0.55 - sun * 0.85));
  if (tapped('KeyP')) state.paused = true;
  if (tapped('KeyM')) state.mapOpen = true;
  if (tapped('KeyR')) { resetGame(); say('Deliveries restarted — good luck, Mara!'); }
  if (mouse.wheel) view.zoom = Math.max(0.34, Math.min(1.2, view.zoom * (mouse.wheel > 0 ? 0.88 : 1.14)));
  if (mouse.clicked) {
    const wx = view.cx + (mouse.x - view.w / 2) / view.zoom;
    const wy = view.cy + (mouse.y - view.h / 2) / view.zoom;
    state.waypoint = { x: wx, y: wy };
    state.route = routeTo(state.player.x, state.player.y, wx, wy);
    state.targetPos = [wx, wy];
    say('Waypoint set — gold route updated.', 1.8);
  }
  // --- movement, one state per way of crossing the island ---
  const ax = (held('east') ? 1 : 0) - (held('west') ? 1 : 0);
  const ay = (held('south') ? 1 : 0) - (held('north') ? 1 : 0);
  state.player.moving = false;
  if (state.mode === 'foot') {
    const sprinting = held('sprint') && state.stamina > 0.02 && (ax || ay);
    state.stamina = Math.max(0, Math.min(1,
      state.stamina + (sprinting ? -dt * 0.32 : dt * 0.22)));
    if (ax || ay) {
      const len = Math.hypot(ax, ay), speed = sprinting ? 345 : 215;
      tryMove(state.player.x + (ax / len) * speed * dt,
        state.player.y + (ay / len) * speed * dt, null);
      state.player.moving = true; state.player.phase += dt * (sprinting ? 13 : 9.5);
      state.heading = Math.atan2(ay, ax);
    }
  } else { // cart and skiff share throttle-and-steer handling, different ground
    const top = state.mode === 'cart' ? 480 : 400;
    if (held('north')) state.speed = Math.min(top, state.speed + 310 * dt);
    else if (held('south')) state.speed = Math.max(-135, state.speed - 350 * dt);
    else state.speed *= Math.pow(0.35, dt); // rolling / water drag
    if (Math.abs(state.speed) > 12) {
      if (held('west')) state.heading -= 1.9 * dt * Math.sign(state.speed);
      if (held('east')) state.heading += 1.9 * dt * Math.sign(state.speed);
    }
    const nx = state.player.x + Math.cos(state.heading) * state.speed * dt;
    const ny = state.player.y + Math.sin(state.heading) * state.speed * dt;
    if (!tryMove(nx, ny, state.mode)) state.speed *= 0.25;
    state.player.moving = Math.abs(state.speed) > 25;
    if (state.mode === 'cart') {
      state.cart.x = state.player.x; state.cart.y = state.player.y;
      state.cart.angle = state.heading; state.cart.wheel += state.speed * dt / 26;
      if (Math.abs(state.speed) > 190 && Math.random() < 0.55)
        puff(state.player.x - Math.cos(state.heading) * 85,
          state.player.y - Math.sin(state.heading) * 85 + 30, 1, 'rgba(226,198,150,0.5)', 30);
    } else {
      state.skiff.x = state.player.x; state.skiff.y = state.player.y;
      state.skiff.angle = state.heading;
      if (Math.abs(state.speed) > 150 && Math.random() < 0.5)
        puff(state.player.x - Math.cos(state.heading) * 80,
          state.player.y - Math.sin(state.heading) * 80 + 16, 1, 'rgba(220,248,255,0.55)', 34);
    }
  }
  // --- entering and leaving vehicles ---
  const nearCart = Math.hypot(state.player.x - state.cart.x, state.player.y - state.cart.y) < 170;
  const nearSkiff = Math.hypot(state.player.x - state.skiff.x, state.player.y - state.skiff.y) < 190;
  state.prompt = '';
  if (state.mode === 'foot' && nearCart) state.prompt = 'E — drive the brass cart';
  else if (state.mode === 'foot' && nearSkiff) state.prompt = 'E — sail the skiff';
  else if (state.mode !== 'foot') state.prompt = state.mode === 'cart'
    ? 'E — hop off the cart' : 'E — step ashore';
  if (tapped('KeyE')) {
    if (state.mode === 'foot' && nearCart) {
      state.mode = 'cart'; state.speed = 0; state.heading = state.cart.angle;
      state.player.x = state.cart.x; state.player.y = state.cart.y; sfxHorn();
      say('Brass cart! W/S throttle, A/D steer — causeways are fastest.');
    } else if (state.mode === 'foot' && nearSkiff) {
      state.mode = 'skiff'; state.speed = 0; state.heading = state.skiff.angle;
      state.player.x = state.skiff.x; state.player.y = state.skiff.y; sfxSplash();
      say('Skiff away! River, lagoon and sea are yours.');
    } else if (state.mode !== 'foot' && Math.abs(state.speed) < 90) {
      const was = state.mode; state.mode = 'foot'; state.speed = 0;
      state.player.y += was === 'cart' ? 110 : -110;
      if (isBlockedLand(state.player.x, state.player.y)) state.player.y -= was === 'cart' ? 220 : -220;
    }
  }
  if (tapped('Space') && state.mode === 'cart') sfxHorn();
  // --- shells, npcs, particles, quest, discovery, camera ---
  for (const shell of state.shells)
    if (!shell.taken && Math.hypot(state.player.x - shell.x, state.player.y - shell.y) < 68) {
      shell.taken = true; state.shellsGot += 1; state.coins += 15; sfxShell();
      say(`Golden shell ${state.shellsGot}/24  (+15 coins)`, 2);
      puff(shell.x, shell.y, 8, 'rgba(201,160,255,0.7)', 66);
    }
  updateNpcs(dt); updateQuest(); updateDiscovery();
  for (const p of state.particles) { p.life -= dt; p.y -= 28 * dt; p.r += 17 * dt; }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (!state.waypoint && state.quest && state.t % 0.5 < dt) refreshQuest();
  const lead = state.mode === 'foot' ? 0 : 0.32;
  const tx = state.player.x + Math.cos(state.heading) * Math.abs(state.speed) * lead;
  const ty = state.player.y + Math.sin(state.heading) * Math.abs(state.speed) * lead;
  view.cx += (tx - view.cx) * Math.min(1, dt * 3.2);
  view.cy += (ty - view.cy) * Math.min(1, dt * 3.2);
  const halfW = view.w / 2 / view.zoom, halfH = view.h / 2 / view.zoom;
  view.cx = Math.max(Math.min(view.cx, WORLD.width - halfW + 300), halfW - 300);
  view.cy = Math.max(Math.min(view.cy, WORLD.height - halfH + 240), halfH - 240);
  clearOneShots();
}
function draw() {
  drawWorld(ctx, state, view);
  drawHud(ctx, state, view);
}
// Overlay keys work even while paused / mapping.
addEventListener('keydown', (e) => {
  if (e.code === 'KeyM' && state.mapOpen) state.mapOpen = false;
  if (e.code === 'Escape') { state.mapOpen = false; state.paused = false; }
  if (e.code === 'KeyP' && state.paused) state.paused = false;
});
bindInput(canvas, wakeAudio);
resetGame();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else say('Delivery 1: pick up beacon oil at Saltwind Harbor!', 5);
draw(); // first frame at once, so a screenshot never catches a blank canvas

let last = performance.now(), accumulator = 0;
const STEP = 1 / 60; // fixed timestep: logic at 60 Hz, render every frame
function frame(now) {
  accumulator += Math.min(0.1, (now - last) / 1000); last = now;
  while (accumulator >= STEP) { update(STEP); accumulator -= STEP; }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
