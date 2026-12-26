import {
  CAM_STATIC_DURATION_SECONDS,
  DIFFICULTY_CONFIGS,
  FLASH_COOLDOWN_SECONDS,
  JUMPSCARE_DURATION_SECONDS,
  NIGHT_DURATION_SECONDS,
  RECOIL_DURATION_SECONDS,
  ROUTE_WEIGHTS,
} from './config';
import type {
  AfsinLocation,
  AttackRoute,
  AudioEvent,
  BedAngle,
  CafeteriaSpotIndex,
  CameraId,
  DeathReason,
  Difficulty,
  GameState,
  StepResult,
} from './types';

export type RngFn = () => number;

function randRange(min: number, max: number, rng: RngFn): number {
  return min + (max - min) * rng();
}

export function pickCafeteriaSpotIndex(rng: RngFn = Math.random): CafeteriaSpotIndex {
  const idx = Math.floor(rng() * 4);
  if (idx <= 0) return 0;
  if (idx === 1) return 1;
  if (idx === 2) return 2;
  return 3;
}

/**
 * Picks among the 3 balanced attack routes (35% door, 35% right, 30% vent)
 * while strictly prohibiting the same route more than 2 times in a row.
 */
export function pickBalancedAttackRoute(
  lastRoute: AttackRoute | null,
  consecutiveCount: number,
  rng: RngFn = Math.random
): AttackRoute {
  const routes: AttackRoute[] = ['door', 'right', 'vent'];
  const eligible =
    lastRoute !== null && consecutiveCount >= 2
      ? routes.filter((r) => r !== lastRoute)
      : routes;

  const totalWeight = eligible.reduce((sum, r) => sum + ROUTE_WEIGHTS[r], 0);
  let roll = rng() * totalWeight;
  for (const r of eligible) {
    roll -= ROUTE_WEIGHTS[r];
    if (roll <= 0) {
      return r;
    }
  }
  return eligible[eligible.length - 1];
}

export function formatNightTime(elapsedSeconds: number): string {
  const clamped = Math.max(0, Math.min(NIGHT_DURATION_SECONDS, elapsedSeconds));
  const totalInGameMinutes = Math.floor((clamped / NIGHT_DURATION_SECONDS) * 360);
  const hours = Math.floor(totalInGameMinutes / 60);
  const minutes = totalInGameMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function createInitialState(
  difficulty: Difficulty = 'normal',
  phase: GameState['phase'] = 'title',
  rng: RngFn = Math.random
): GameState {
  const cfg = DIFFICULTY_CONFIGS[difficulty];
  return {
    phase,
    difficulty,
    elapsedSeconds: 0,
    bedAngle: 'ayak_ucu',
    camerasOpen: false,
    activeCamera: 'CAM1',
    battery: 100,
    flashCooldown: 0,
    flashIntensity: 0,
    camStaticTimer: 0,
    isUnderBlanket: false,
    oxygen: 100,
    flashWarningTimer: 0,
    heartbeatTimer: 0,
    recoilEffect: null,
    jumpscareTimer: 0,
    deathReason: null,
    repelCount: 0,
    afsin: {
      location: 'CAFETERIA',
      cafeteriaSpotIndex: pickCafeteriaSpotIndex(rng),
      stateTime: 0,
      stateDuration: cfg.openingGraceSeconds,
      approachProgress: 0.2,
      fromSprint: false,
      lastAttackRoute: null,
      consecutiveRouteCount: 0,
      ventHideProgress: 0,
      ventExposedTime: 0,
      stepSoundTimer: 0,
    },
  };
}

function triggerJumpscare(
  state: GameState,
  reason: DeathReason,
  events: AudioEvent[]
): GameState {
  events.push({ type: 'jumpscare', intensity: 1 });
  return {
    ...state,
    phase: 'jumpscare',
    camerasOpen: false,
    isUnderBlanket: false,
    jumpscareTimer: JUMPSCARE_DURATION_SECONDS,
    deathReason: reason,
  };
}

function triggerCameraFlickerIfWatching(
  state: GameState,
  events: AudioEvent[]
): void {
  state.camStaticTimer = CAM_STATIC_DURATION_SECONDS;
  if (state.camerasOpen) {
    events.push({ type: 'cam_flicker', intensity: 0.7 });
  }
}

export function setBedAngle(state: GameState, angle: BedAngle): StepResult {
  if (state.phase !== 'playing' || state.camerasOpen || state.isUnderBlanket) {
    return { state, events: [] };
  }
  if (state.bedAngle === angle) {
    return { state, events: [] };
  }
  return {
    state: { ...state, bedAngle: angle },
    events: [],
  };
}

export function toggleCameras(state: GameState, forceOpen?: boolean): StepResult {
  if (state.phase !== 'playing') {
    return { state, events: [] };
  }
  const nextOpen = forceOpen !== undefined ? forceOpen : !state.camerasOpen;
  if (nextOpen === state.camerasOpen) {
    return { state, events: [] };
  }
  if (nextOpen) {
    if (state.battery <= 0 || state.isUnderBlanket) {
      return { state, events: [] };
    }
    return {
      state: {
        ...state,
        camerasOpen: true,
        camStaticTimer: CAM_STATIC_DURATION_SECONDS,
      },
      events: [{ type: 'cam_open' }],
    };
  }
  return {
    state: {
      ...state,
      camerasOpen: false,
      camStaticTimer: 0,
    },
    events: [{ type: 'cam_close' }],
  };
}

export function selectCamera(state: GameState, camId: CameraId): StepResult {
  if (state.phase !== 'playing' || !state.camerasOpen) {
    return { state, events: [] };
  }
  if (state.activeCamera === camId) {
    return { state, events: [] };
  }
  return {
    state: {
      ...state,
      activeCamera: camId,
      camStaticTimer: CAM_STATIC_DURATION_SECONDS,
    },
    events: [{ type: 'cam_switch' }],
  };
}

export function setBlanketHeld(state: GameState, held: boolean): StepResult {
  if (state.phase !== 'playing') {
    return { state, events: [] };
  }
  if (held === state.isUnderBlanket) {
    return { state, events: [] };
  }
  if (held) {
    return {
      state: {
        ...state,
        isUnderBlanket: true,
        camerasOpen: false,
        camStaticTimer: 0,
      },
      events: [{ type: 'blanket_pull' }],
    };
  }
  return {
    state: {
      ...state,
      isUnderBlanket: false,
    },
    events: [{ type: 'blanket_release' }],
  };
}

export function triggerFlash(
  state: GameState,
  rng: RngFn = Math.random
): StepResult {
  if (
    state.phase !== 'playing' ||
    state.camerasOpen ||
    state.isUnderBlanket ||
    state.flashCooldown > 0
  ) {
    return { state, events: [] };
  }

  const events: AudioEvent[] = [{ type: 'flash' }];
  const cfg = DIFFICULTY_CONFIGS[state.difficulty];
  let nextState: GameState = {
    ...state,
    flashCooldown: FLASH_COOLDOWN_SECONDS,
    flashIntensity: 1,
  };

  const { location } = state.afsin;
  const hitDoor = location === 'DOOR_ATTACK' && state.bedAngle === 'ayak_ucu';
  const hitRight = location === 'RIGHT_ATTACK' && state.bedAngle === 'sag_yan';

  if (hitDoor || hitRight) {
    events.push({ type: 'flash_repel' });
    const returnToCorridor = rng() < 0.35;
    const nextLoc: AfsinLocation = returnToCorridor ? 'CORRIDOR_PEEK' : 'CAFETERIA';
    const tensionScale = Math.max(
      0.74,
      1 - (state.elapsedSeconds / NIGHT_DURATION_SECONDS) * 0.24
    );
    const nextDuration = returnToCorridor
      ? randRange(cfg.corridorMin, cfg.corridorMax, rng) * tensionScale
      : randRange(cfg.cafeteriaMin, cfg.cafeteriaMax, rng) * tensionScale;

    nextState = {
      ...nextState,
      camStaticTimer: CAM_STATIC_DURATION_SECONDS,
      repelCount: state.repelCount + 1,
      recoilEffect: {
        angle: state.bedAngle,
        timer: RECOIL_DURATION_SECONDS,
        duration: RECOIL_DURATION_SECONDS,
      },
      afsin: {
        ...state.afsin,
        location: nextLoc,
        cafeteriaSpotIndex:
          nextLoc === 'CAFETERIA' && !state.camerasOpen
            ? pickCafeteriaSpotIndex(rng)
            : state.afsin.cafeteriaSpotIndex,
        stateTime: 0,
        stateDuration: nextDuration,
        approachProgress: 0.15,
        fromSprint: false,
        ventHideProgress: 0,
        ventExposedTime: 0,
        stepSoundTimer: 0,
      },
    };
  } else if (location === 'VENT_HANGING' || location === 'VENT_WARNING') {
    // Flash explicitly does NOT work on ceiling vent hanging threat
    events.push({ type: 'flash_ineffective' });
    nextState = {
      ...nextState,
      flashWarningTimer: 1.6,
    };
  }

  return { state: nextState, events };
}

export function stepGame(
  prevState: GameState,
  rawDt: number,
  rng: RngFn = Math.random
): StepResult {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  const events: AudioEvent[] = [];

  if (prevState.phase === 'jumpscare') {
    const remaining = Math.max(0, prevState.jumpscareTimer - dt);
    if (remaining <= 0) {
      return {
        state: {
          ...prevState,
          phase: 'defeat',
          jumpscareTimer: 0,
        },
        events,
      };
    }
    return {
      state: {
        ...prevState,
        jumpscareTimer: remaining,
      },
      events,
    };
  }

  if (prevState.phase !== 'playing') {
    return { state: prevState, events };
  }

  const cfg = DIFFICULTY_CONFIGS[prevState.difficulty];
  const state: GameState = { ...prevState, afsin: { ...prevState.afsin } };

  // 1. Night clock -> 06:00 victory
  state.elapsedSeconds = Math.min(NIGHT_DURATION_SECONDS, state.elapsedSeconds + dt);
  if (state.elapsedSeconds >= NIGHT_DURATION_SECONDS) {
    events.push({ type: 'victory' });
    return {
      state: {
        ...state,
        phase: 'victory',
        camerasOpen: false,
        isUnderBlanket: false,
      },
      events,
    };
  }

  // 2. Cooldowns & timers
  state.flashCooldown = Math.max(0, state.flashCooldown - dt);
  state.flashIntensity = Math.max(0, state.flashIntensity - dt * 2.1);
  state.camStaticTimer = Math.max(0, state.camStaticTimer - dt);
  state.flashWarningTimer = Math.max(0, state.flashWarningTimer - dt);

  if (state.recoilEffect) {
    const nextRecoil = state.recoilEffect.timer - dt;
    state.recoilEffect =
      nextRecoil > 0 ? { ...state.recoilEffect, timer: nextRecoil } : null;
  }

  // 3. Camera battery drain
  if (state.camerasOpen) {
    const nextBattery = Math.max(0, state.battery - cfg.batteryDrainPerSec * dt);
    state.battery = nextBattery;
    if (nextBattery <= 0) {
      state.camerasOpen = false;
      state.camStaticTimer = 0;
      events.push({ type: 'battery_dead' });
    }
  }

  // 4. Blanket Oxygen drain / recovery
  if (state.isUnderBlanket) {
    state.oxygen = Math.max(0, state.oxygen - cfg.oxygenDrainPerSec * dt);
    if (state.oxygen <= 0) {
      return {
        state: triggerJumpscare(state, 'oxygen', events),
        events,
      };
    }
  } else {
    state.oxygen = Math.min(100, state.oxygen + cfg.oxygenRecoverPerSec * dt);
  }

  // Heartbeat pacing
  const highTension =
    state.isUnderBlanket ||
    state.afsin.location === 'DOOR_ATTACK' ||
    state.afsin.location === 'RIGHT_ATTACK' ||
    state.afsin.location === 'VENT_HANGING' ||
    state.afsin.location === 'CORRIDOR_SPRINT';

  if (highTension) {
    const beatInterval =
      state.isUnderBlanket && state.oxygen < 35
        ? 0.5
        : state.afsin.location === 'VENT_HANGING' ||
            state.afsin.location === 'CORRIDOR_SPRINT'
          ? 0.62
          : 0.9;
    state.heartbeatTimer += dt;
    if (state.heartbeatTimer >= beatInterval) {
      state.heartbeatTimer = 0;
      events.push({
        type: 'heartbeat',
        intensity: state.isUnderBlanket ? 0.92 : 0.55,
      });
    }
  } else {
    state.heartbeatTimer = 0;
  }

  // 5. Afşin single-state AI progression
  const tensionScale = Math.max(
    0.74,
    1 - (state.elapsedSeconds / NIGHT_DURATION_SECONDS) * 0.24
  );

  const afsin = state.afsin;
  afsin.stateTime += dt;

  switch (afsin.location) {
    case 'CAFETERIA': {
      afsin.approachProgress = Math.min(
        1,
        0.2 + (afsin.stateTime / Math.max(0.1, afsin.stateDuration)) * 0.8
      );
      if (afsin.stateTime >= afsin.stateDuration) {
        afsin.location = 'CORRIDOR_PEEK';
        afsin.stateTime = 0;
        afsin.stateDuration =
          randRange(cfg.corridorMin, cfg.corridorMax, rng) * tensionScale;
        afsin.approachProgress = 0;
        afsin.stepSoundTimer = 0;
        triggerCameraFlickerIfWatching(state, events);
        events.push({ type: 'footstep_heavy', intensity: 0.42 });
      }
      break;
    }

    case 'CORRIDOR_PEEK': {
      // Smoothly peeks head from right wall gap over first 1.2s, then holds position
      afsin.approachProgress = Math.min(1, afsin.stateTime / 1.2);
      if (afsin.stateTime >= afsin.stateDuration) {
        const chosenRoute = pickBalancedAttackRoute(
          afsin.lastAttackRoute,
          afsin.consecutiveRouteCount,
          rng
        );
        if (chosenRoute === afsin.lastAttackRoute) {
          afsin.consecutiveRouteCount += 1;
        } else {
          afsin.lastAttackRoute = chosenRoute;
          afsin.consecutiveRouteCount = 1;
        }

        triggerCameraFlickerIfWatching(state, events);

        if (chosenRoute === 'door') {
          // Rare chance to run straight down center of CAM 2 corridor before hitting Ayak Ucu door
          if (rng() < cfg.rareSprintOnDoorChance) {
            afsin.location = 'CORRIDOR_SPRINT';
            afsin.stateTime = 0;
            afsin.stateDuration = cfg.sprintDuration;
            afsin.approachProgress = 0;
            afsin.fromSprint = true;
            afsin.stepSoundTimer = 0;
            events.push({ type: 'footstep_sprint', intensity: 0.85 });
          } else {
            afsin.location = 'DOOR_ATTACK';
            afsin.stateTime = 0;
            afsin.stateDuration = cfg.doorWindow * tensionScale;
            afsin.approachProgress = 0;
            afsin.fromSprint = false;
            afsin.stepSoundTimer = 0;
            events.push({ type: 'footstep_heavy', intensity: 0.8 });
          }
        } else if (chosenRoute === 'right') {
          afsin.location = 'RIGHT_ATTACK';
          afsin.stateTime = 0;
          afsin.stateDuration = cfg.rightWindow * tensionScale;
          afsin.approachProgress = 0;
          afsin.fromSprint = false;
          afsin.stepSoundTimer = 0;
          events.push({ type: 'footstep_heavy', intensity: 0.82 });
        } else {
          // Ceiling vent route (30%) -> CAM 3 warning then upside-down hang
          afsin.location = 'VENT_WARNING';
          afsin.stateTime = 0;
          afsin.stateDuration = cfg.ventWarningDuration;
          afsin.approachProgress = 0;
          afsin.fromSprint = false;
          afsin.stepSoundTimer = 0;
          events.push({ type: 'vent_clank', intensity: 0.9 });
        }
      }
      break;
    }

    case 'CORRIDOR_SPRINT': {
      afsin.approachProgress = Math.min(
        1,
        afsin.stateTime / Math.max(0.1, afsin.stateDuration)
      );
      afsin.stepSoundTimer += dt;
      if (afsin.stepSoundTimer >= 0.34) {
        afsin.stepSoundTimer = 0;
        events.push({
          type: 'footstep_sprint',
          intensity: 0.55 + afsin.approachProgress * 0.45,
        });
      }
      if (afsin.stateTime >= afsin.stateDuration) {
        afsin.location = 'DOOR_ATTACK';
        afsin.stateTime = 0;
        afsin.stateDuration = cfg.sprintDoorWindow;
        afsin.approachProgress = 0.55;
        afsin.fromSprint = true;
        afsin.stepSoundTimer = 0;
        triggerCameraFlickerIfWatching(state, events);
        events.push({ type: 'footstep_heavy', intensity: 1 });
      }
      break;
    }

    case 'DOOR_ATTACK': {
      const startProgress = afsin.fromSprint ? 0.55 : 0;
      afsin.approachProgress = Math.min(
        1,
        startProgress +
          (afsin.stateTime / Math.max(0.1, afsin.stateDuration)) * (1 - startProgress)
      );
      afsin.stepSoundTimer += dt;
      if (afsin.stepSoundTimer >= 1.7) {
        afsin.stepSoundTimer = 0;
        events.push({ type: 'footstep_heavy', intensity: 0.72 });
      }
      if (afsin.stateTime >= afsin.stateDuration) {
        return {
          state: triggerJumpscare(
            state,
            afsin.fromSprint ? 'sprint' : 'door',
            events
          ),
          events,
        };
      }
      break;
    }

    case 'RIGHT_ATTACK': {
      afsin.approachProgress = Math.min(
        1,
        afsin.stateTime / Math.max(0.1, afsin.stateDuration)
      );
      afsin.stepSoundTimer += dt;
      if (afsin.stepSoundTimer >= 1.65) {
        afsin.stepSoundTimer = 0;
        events.push({ type: 'footstep_heavy', intensity: 0.78 });
      }
      if (afsin.stateTime >= afsin.stateDuration) {
        return {
          state: triggerJumpscare(state, 'right', events),
          events,
        };
      }
      break;
    }

    case 'VENT_WARNING': {
      afsin.approachProgress = Math.min(
        1,
        afsin.stateTime / Math.max(0.1, afsin.stateDuration)
      );
      afsin.stepSoundTimer += dt;
      if (afsin.stepSoundTimer >= 1.15) {
        afsin.stepSoundTimer = 0;
        events.push({
          type: 'vent_clank',
          intensity: 0.68 + afsin.approachProgress * 0.32,
        });
      }
      if (afsin.stateTime >= afsin.stateDuration) {
        afsin.location = 'VENT_HANGING';
        afsin.stateTime = 0;
        afsin.stateDuration = cfg.ventHideClearDuration;
        afsin.approachProgress = 0;
        afsin.ventHideProgress = 0;
        afsin.ventExposedTime = 0;
        afsin.stepSoundTimer = 0;
        triggerCameraFlickerIfWatching(state, events);
        events.push({ type: 'vent_enter', intensity: 1 });
      }
      break;
    }

    case 'VENT_HANGING': {
      // Smoothly descends upside down from top edge (-100% -> -4%) over ~0.85s
      afsin.approachProgress = Math.min(1, afsin.stateTime / 0.85);

      if (state.isUnderBlanket) {
        afsin.ventHideProgress += dt;
        afsin.stepSoundTimer += dt;
        if (afsin.stepSoundTimer >= 1.05) {
          afsin.stepSoundTimer = 0;
          events.push({ type: 'vent_clank', intensity: 0.65 });
        }
        if (afsin.ventHideProgress >= cfg.ventHideClearDuration) {
          // Afşin climbs back up into the ceiling vent and leaves!
          events.push({ type: 'afsin_depart' });
          state.repelCount += 1;
          afsin.location = 'CAFETERIA';
          if (!state.camerasOpen) {
            afsin.cafeteriaSpotIndex = pickCafeteriaSpotIndex(rng);
          }
          afsin.stateTime = 0;
          afsin.stateDuration =
            randRange(cfg.cafeteriaMin, cfg.cafeteriaMax, rng) * tensionScale;
          afsin.approachProgress = 0.15;
          afsin.ventHideProgress = 0;
          afsin.ventExposedTime = 0;
          afsin.stepSoundTimer = 0;
          triggerCameraFlickerIfWatching(state, events);
        }
      } else {
        // Player has 3.5-4.0s to pull blanket; lifting blanket early shortens remaining grace
        const graceLimit =
          afsin.ventHideProgress > 0.4
            ? Math.min(0.75, cfg.ventHangReactionWindow * 0.25)
            : cfg.ventHangReactionWindow;
        afsin.ventExposedTime += dt;
        if (afsin.ventExposedTime >= graceLimit) {
          return {
            state: triggerJumpscare(state, 'vent', events),
            events,
          };
        }
      }
      break;
    }
  }

  return { state, events };
}
