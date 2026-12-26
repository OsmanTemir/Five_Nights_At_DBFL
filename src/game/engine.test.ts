import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  formatNightTime,
  pickBalancedAttackRoute,
  selectCamera,
  setBedAngle,
  setBlanketHeld,
  stepGame,
  toggleCameras,
  triggerFlash,
} from './engine';
import {
  CAFETERIA_SPOTS,
  CAMERAS,
  CAM_STATIC_DURATION_SECONDS,
  DIFFICULTY_CONFIGS,
  FLASH_COOLDOWN_SECONDS,
  NIGHT_DURATION_SECONDS,
} from './config';
import type { AttackRoute } from './types';

function advance(
  initial: ReturnType<typeof createInitialState>,
  seconds: number,
  rng = () => 0.5
) {
  let state = initial;
  const allEvents: ReturnType<typeof stepGame>['events'] = [];
  const step = 0.05;
  const count = Math.ceil(seconds / step);
  for (let i = 0; i < count; i++) {
    const dt = Math.min(step, seconds - i * step);
    if (dt <= 0) break;
    const res = stepGame(state, dt, rng);
    state = res.state;
    allEvents.push(...res.events);
  }
  return { state, events: allEvents };
}

test('exactly 3 cameras exist (CAM1 Yemekhane, CAM2 Koridor, CAM3 Oda & Tavan Mazgalı)', () => {
  assert.equal(CAMERAS.length, 3);
  assert.deepEqual(
    CAMERAS.map((c) => c.id),
    ['CAM1', 'CAM2', 'CAM3']
  );
});

test('CAM 1 picks randomly among 4 safe spots per match and on return without shifting while watching', () => {
  assert.equal(CAFETERIA_SPOTS.length, 4);
  const picks = [0.05, 0.3, 0.6, 0.9].map(
    (r) => createInitialState('normal', 'playing', () => r).afsin.cafeteriaSpotIndex
  );
  assert.deepEqual(picks, [0, 1, 2, 3]);

  // Never shifts spot while cameras are open and watching CAM 1
  const watching = toggleCameras(
    createInitialState('normal', 'playing', () => 0.3),
    true
  ).state;
  assert.equal(watching.afsin.cafeteriaSpotIndex, 1);
  const afterWatching = advance(watching, 2.0, () => 0.9).state;
  assert.equal(afterWatching.afsin.location, 'CAFETERIA');
  assert.equal(afterWatching.afsin.cafeteriaSpotIndex, 1);

  // Re-rolls spot when repelled back to CAFETERIA while cameras are closed
  const rightThreat = {
    ...createInitialState('normal', 'playing', () => 0.05),
    bedAngle: 'sag_yan' as const,
    afsin: {
      ...createInitialState('normal', 'playing', () => 0.05).afsin,
      location: 'RIGHT_ATTACK' as const,
      cafeteriaSpotIndex: 0 as const,
    },
  };
  let call = 0;
  const seqRng = () => {
    call += 1;
    // call 1: returnToCorridor check (>= 0.35 => CAFETERIA), call 2: duration, call 3: cafeteriaSpotIndex (0.8 => spot 3)
    return call === 1 ? 0.8 : call === 2 ? 0.5 : 0.8;
  };
  const repelled = triggerFlash(rightThreat, seqRng);
  assert.equal(repelled.state.afsin.location, 'CAFETERIA');
  assert.equal(repelled.state.afsin.cafeteriaSpotIndex, 3);
});

test('formatNightTime maps 0..180s cleanly across 00:00..06:00', () => {
  assert.equal(formatNightTime(0), '00:00');
  assert.equal(formatNightTime(30), '01:00');
  assert.equal(formatNightTime(90), '03:00');
  assert.equal(formatNightTime(180), '06:00');
});

test('balanced 3-route picker hits all 3 routes and never repeats the same route 3 times in a row', () => {
  // Deterministic pseudo-RNG (LCG)
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  let last: AttackRoute | null = null;
  let streak = 0;
  const counts: Record<AttackRoute, number> = { door: 0, right: 0, vent: 0 };

  for (let i = 0; i < 600; i++) {
    const next = pickBalancedAttackRoute(last, streak, rng);
    counts[next] += 1;
    if (next === last) {
      streak += 1;
    } else {
      last = next;
      streak = 1;
    }
    assert.ok(streak <= 2, `Route ${next} repeated ${streak} times in a row`);
  }

  // Ensure Sağ Yan, Ayak Ucu, and Mazgal all occur at balanced proportions
  assert.ok(counts.door > 150, `door count too low: ${counts.door}`);
  assert.ok(counts.right > 150, `right count too low: ${counts.right}`);
  assert.ok(counts.vent > 120, `vent count too low: ${counts.vent}`);
});

test('room transition triggers 0.35s camera static flicker while watching cameras', () => {
  const s0 = createInitialState('normal', 'playing');
  const opened = toggleCameras(s0, true).state;
  const settled = {
    ...opened,
    camStaticTimer: 0,
    afsin: {
      ...opened.afsin,
      location: 'CAFETERIA' as const,
      stateTime: opened.afsin.stateDuration - 0.02,
    },
  };

  const stepped = stepGame(settled, 0.04, () => 0.5);
  assert.equal(stepped.state.afsin.location, 'CORRIDOR_PEEK');
  assert.equal(stepped.state.camStaticTimer, CAM_STATIC_DURATION_SECONDS);
  assert.ok(stepped.events.some((e) => e.type === 'cam_flicker'));
});

test('flash does not consume battery, enforces 2.5s cooldown, and repels door or right side', () => {
  const s0 = createInitialState('normal', 'playing');
  const rightThreat = {
    ...s0,
    bedAngle: 'sag_yan' as const,
    afsin: {
      ...s0.afsin,
      location: 'RIGHT_ATTACK' as const,
      stateTime: 1,
      stateDuration: 5,
    },
  };

  const repelled = triggerFlash(rightThreat, () => 0.8);
  assert.equal(repelled.state.battery, 100);
  assert.equal(repelled.state.flashCooldown, FLASH_COOLDOWN_SECONDS);
  assert.equal(repelled.state.afsin.location, 'CAFETERIA');
  assert.equal(repelled.state.repelCount, 1);
  assert.equal(repelled.state.recoilEffect?.angle, 'sag_yan');
});

test('upside-down vent hanging ignores flash, gives 3.5-4s reaction, clears in 2.5-3s under blanket, and kills on oxygen 0%', () => {
  const cfg = DIFFICULTY_CONFIGS.normal;
  const s0 = createInitialState('normal', 'playing');
  const ventHanging = {
    ...s0,
    afsin: {
      ...s0.afsin,
      location: 'VENT_HANGING' as const,
      stateTime: 0,
      stateDuration: cfg.ventHideClearDuration,
    },
  };

  // Flash does NOT repel upside-down vent hanging
  const flashed = triggerFlash(ventHanging);
  assert.equal(flashed.state.afsin.location, 'VENT_HANGING');
  assert.ok(flashed.events.some((e) => e.type === 'flash_ineffective'));

  // Holding blanket for 2.5-3s clears Afşin back to Cafeteria
  const under = setBlanketHeld(flashed.state, true).state;
  const survived = advance(under, cfg.ventHideClearDuration + 0.1, () => 0.5);
  assert.equal(survived.state.phase, 'playing');
  assert.equal(survived.state.afsin.location, 'CAFETERIA');
  assert.ok(survived.events.some((e) => e.type === 'afsin_depart'));

  // Not pulling blanket within 3.5-4s triggers vent jumpscare
  const caught = advance(ventHanging, cfg.ventHangReactionWindow + 0.1);
  assert.equal(caught.state.phase, 'jumpscare');
  assert.equal(caught.state.deathReason, 'vent');

  // Oxygen hitting 0% under blanket triggers oxygen jumpscare
  const lowOxy = { ...under, oxygen: 2 };
  const suffocated = advance(lowOxy, 0.5);
  assert.equal(suffocated.state.phase, 'jumpscare');
  assert.equal(suffocated.state.deathReason, 'oxygen');
});

test('cameras drain battery to 0% and shut down while bed/flash/blanket remain usable', () => {
  const s0 = createInitialState('normal', 'playing');
  const opened = toggleCameras(s0, true);
  const switched = selectCamera(opened.state, 'CAM3');
  assert.equal(switched.state.activeCamera, 'CAM3');

  const depleted = advance({ ...switched.state, battery: 1.0 }, 1.0);
  assert.equal(depleted.state.battery, 0);
  assert.equal(depleted.state.camerasOpen, false);

  const panned = setBedAngle(depleted.state, 'sag_yan');
  assert.equal(panned.state.bedAngle, 'sag_yan');
  const hidden = setBlanketHeld(panned.state, true);
  assert.equal(hidden.state.isUnderBlanket, true);
});

test('reaching 06:00 triggers victory state', () => {
  const s0 = createInitialState('kolay', 'playing');
  const win = advance({ ...s0, elapsedSeconds: NIGHT_DURATION_SECONDS - 0.1 }, 0.2);
  assert.equal(win.state.phase, 'victory');
  assert.ok(win.events.some((e) => e.type === 'victory'));
});
