import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  formatNightTime,
  selectCamera,
  setBedAngle,
  setBlanketHeld,
  stepGame,
  toggleCameras,
  triggerFlash,
} from './engine';
import {
  DIFFICULTY_CONFIGS,
  FLASH_COOLDOWN_SECONDS,
  NIGHT_DURATION_SECONDS,
} from './config';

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

test('formatNightTime maps 0..180s cleanly across 00:00..06:00', () => {
  assert.equal(formatNightTime(0), '00:00');
  assert.equal(formatNightTime(30), '01:00');
  assert.equal(formatNightTime(90), '03:00');
  assert.equal(formatNightTime(180), '06:00');
});

test('flash does not consume battery and enforces 2.5s cooldown', () => {
  const s0 = createInitialState('normal', 'playing');
  const r1 = triggerFlash(s0);
  assert.equal(r1.state.battery, 100);
  assert.equal(r1.state.flashCooldown, FLASH_COOLDOWN_SECONDS);
  assert.equal(r1.events[0]?.type, 'flash');

  // Spam attempt during cooldown is ignored
  const r2 = triggerFlash(r1.state);
  assert.equal(r2.events.length, 0);

  // After 2.5s cooldown completes, flash works again without draining battery
  const stepped = advance(r1.state, 2.55);
  assert.equal(stepped.state.flashCooldown, 0);
  const r3 = triggerFlash(stepped.state);
  assert.equal(r3.events[0]?.type, 'flash');
  assert.equal(r3.state.battery, 100);
});

test('flash repels Afşin only when looking at the matching bed angle', () => {
  const s0 = createInitialState('normal', 'playing');
  const doorThreat = {
    ...s0,
    bedAngle: 'sag_yan' as const,
    afsin: {
      ...s0.afsin,
      location: 'DOOR_ATTACK' as const,
      stateTime: 1,
      stateDuration: 5,
    },
  };

  // Flashing Sağ Yan does not repel Door threat
  const wrongAngle = triggerFlash(doorThreat, () => 0.8);
  assert.equal(wrongAngle.state.afsin.location, 'DOOR_ATTACK');
  assert.equal(wrongAngle.state.repelCount, 0);

  // Switch to Ayak Ucu after cooldown and flash -> repels Afşin
  const ready = { ...doorThreat, bedAngle: 'ayak_ucu' as const };
  const rightAngle = triggerFlash(ready, () => 0.8);
  assert.equal(rightAngle.state.afsin.location, 'CAFETERIA');
  assert.equal(rightAngle.state.repelCount, 1);
  assert.ok(rightAngle.events.some((e) => e.type === 'flash_repel'));
  assert.equal(rightAngle.state.recoilEffect?.angle, 'ayak_ucu');
});

test('cameras drain battery to 0% and shut down while bed/flash/blanket remain usable', () => {
  const s0 = createInitialState('normal', 'playing');
  const opened = toggleCameras(s0, true);
  assert.equal(opened.state.camerasOpen, true);

  const switched = selectCamera(opened.state, 'CAM3');
  assert.equal(switched.state.activeCamera, 'CAM3');

  // Force low battery and step until 0%
  const lowBat = { ...switched.state, battery: 1.0 };
  const depleted = advance(lowBat, 1.0);
  assert.equal(depleted.state.battery, 0);
  assert.equal(depleted.state.camerasOpen, false);
  assert.ok(depleted.events.some((e) => e.type === 'battery_dead'));

  // Cannot reopen cameras at 0%
  const retryCam = toggleCameras(depleted.state, true);
  assert.equal(retryCam.state.camerasOpen, false);

  // Bed angle, Flash, and Blanket still work at 0% battery
  const panned = setBedAngle(depleted.state, 'sag_yan');
  assert.equal(panned.state.bedAngle, 'sag_yan');
  const flashed = triggerFlash(panned.state);
  assert.equal(flashed.events[0]?.type, 'flash');
  const hidden = setBlanketHeld(flashed.state, true);
  assert.equal(hidden.state.isUnderBlanket, true);
});

test('vent infiltration ignores flash, is defended by holding blanket, and kills on oxygen 0%', () => {
  const s0 = createInitialState('normal', 'playing');
  const ventInside = {
    ...s0,
    afsin: {
      ...s0.afsin,
      location: 'VENT_INSIDE' as const,
      stateTime: 0,
      stateDuration: DIFFICULTY_CONFIGS.normal.ventStayDuration,
    },
  };

  // Flash does NOT repel vent threat
  const flashed = triggerFlash(ventInside);
  assert.equal(flashed.state.afsin.location, 'VENT_INSIDE');
  assert.ok(flashed.events.some((e) => e.type === 'flash_ineffective'));

  // Holding blanket through stay duration forces Afşin to depart
  const under = setBlanketHeld(flashed.state, true).state;
  const survived = advance(under, DIFFICULTY_CONFIGS.normal.ventStayDuration + 0.1, () => 0.5);
  assert.equal(survived.state.phase, 'playing');
  assert.equal(survived.state.afsin.location, 'CAFETERIA');
  assert.ok(survived.events.some((e) => e.type === 'afsin_depart'));
  assert.ok(survived.state.oxygen < 100);

  // Holding blanket until oxygen hits 0% triggers jumpscare
  const lowOxy = { ...under, oxygen: 2 };
  const suffocated = advance(lowOxy, 0.5);
  assert.equal(suffocated.state.phase, 'jumpscare');
  assert.equal(suffocated.state.deathReason, 'oxygen');
});

test('corridor sprint progresses to Ayak Ucu door attack and kills if unrepelled', () => {
  const s0 = createInitialState('normal', 'playing');
  const sprinting = {
    ...s0,
    afsin: {
      ...s0.afsin,
      location: 'CORRIDOR_SPRINT' as const,
      stateTime: 0,
      stateDuration: 2.0,
      fromSprint: true,
    },
  };

  const arrived = advance(sprinting, 2.05);
  assert.equal(arrived.state.afsin.location, 'DOOR_ATTACK');
  assert.equal(arrived.state.afsin.fromSprint, true);

  // Failing to flash within sprintDoorWindow causes sprint jumpscare
  const caught = advance(
    arrived.state,
    DIFFICULTY_CONFIGS.normal.sprintDoorWindow + 0.1
  );
  assert.equal(caught.state.phase, 'jumpscare');
  assert.equal(caught.state.deathReason, 'sprint');
});

test('reaching 06:00 (180 seconds) triggers victory state', () => {
  const s0 = createInitialState('kolay', 'playing');
  const nearDawn = {
    ...s0,
    elapsedSeconds: NIGHT_DURATION_SECONDS - 0.1,
  };
  const win = advance(nearDawn, 0.2);
  assert.equal(win.state.phase, 'victory');
  assert.ok(win.events.some((e) => e.type === 'victory'));
});
