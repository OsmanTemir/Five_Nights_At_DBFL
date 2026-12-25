import {
  DIFFICULTY_CONFIGS,
  FLASH_COOLDOWN_SECONDS,
  JUMPSCARE_DURATION_SECONDS,
  NIGHT_DURATION_SECONDS,
  RECOIL_DURATION_SECONDS,
} from './config';
import type {
  AfsinLocation,
  AudioEvent,
  BedAngle,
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

export function formatNightTime(elapsedSeconds: number): string {
  const clamped = Math.max(0, Math.min(NIGHT_DURATION_SECONDS, elapsedSeconds));
  const totalInGameMinutes = Math.floor((clamped / NIGHT_DURATION_SECONDS) * 360);
  const hours = Math.floor(totalInGameMinutes / 60);
  const minutes = totalInGameMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function createInitialState(
  difficulty: Difficulty = 'normal',
  phase: GameState['phase'] = 'title'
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
    camStaticIntensity: 0,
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
      stateTime: 0,
      stateDuration: cfg.openingGraceSeconds,
      approachProgress: 0.15,
      fromSprint: false,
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
        camStaticIntensity: 1,
      },
      events: [{ type: 'cam_open' }],
    };
  }
  return {
    state: {
      ...state,
      camerasOpen: false,
      camStaticIntensity: 0,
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
      camStaticIntensity: 0.9,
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
        camStaticIntensity: 0,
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
    // Flash explicitly does NOT drain battery
    flashCooldown: FLASH_COOLDOWN_SECONDS,
    flashIntensity: 1,
  };

  const { location } = state.afsin;
  const hitDoor = location === 'DOOR_ATTACK' && state.bedAngle === 'ayak_ucu';
  const hitRight = location === 'RIGHT_ATTACK' && state.bedAngle === 'sag_yan';

  if (hitDoor || hitRight) {
    events.push({ type: 'flash_repel' });
    const returnToCorridor = rng() < 0.35;
    const nextLoc: AfsinLocation = returnToCorridor ? 'CORRIDOR_TOP' : 'CAFETERIA';
    const tensionScale = Math.max(
      0.72,
      1 - (state.elapsedSeconds / NIGHT_DURATION_SECONDS) * 0.25
    );
    const nextDuration = returnToCorridor
      ? randRange(cfg.corridorMin, cfg.corridorMax, rng) * tensionScale
      : randRange(cfg.cafeteriaMin, cfg.cafeteriaMax, rng) * tensionScale;

    nextState = {
      ...nextState,
      repelCount: state.repelCount + 1,
      recoilEffect: {
        angle: state.bedAngle,
        timer: RECOIL_DURATION_SECONDS,
        duration: RECOIL_DURATION_SECONDS,
      },
      afsin: {
        location: nextLoc,
        stateTime: 0,
        stateDuration: nextDuration,
        approachProgress: 0.1,
        fromSprint: false,
        ventHideProgress: 0,
        ventExposedTime: 0,
        stepSoundTimer: 0,
      },
    };
  } else if (location === 'VENT_INSIDE' || location === 'VENT_WARNING') {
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
  let state: GameState = { ...prevState, afsin: { ...prevState.afsin } };

  // 1. Advance night clock -> Check 06:00 victory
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

  // 2. Cooldowns & visual decay timers
  state.flashCooldown = Math.max(0, state.flashCooldown - dt);
  state.flashIntensity = Math.max(0, state.flashIntensity - dt * 2.1);
  state.camStaticIntensity = Math.max(0, state.camStaticIntensity - dt * 3.4);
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
      state.camStaticIntensity = 0;
      events.push({ type: 'battery_dead' });
    }
  }

  // 4. Blanket Oxygen drain / recovery & heartbeat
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

  // Heartbeat pacing under blanket or immediate room threat
  const highTension =
    state.isUnderBlanket ||
    state.afsin.location === 'DOOR_ATTACK' ||
    state.afsin.location === 'RIGHT_ATTACK' ||
    state.afsin.location === 'VENT_INSIDE' ||
    state.afsin.location === 'CORRIDOR_SPRINT';

  if (highTension) {
    const beatInterval =
      state.isUnderBlanket && state.oxygen < 35
        ? 0.52
        : state.afsin.location === 'VENT_INSIDE' ||
            state.afsin.location === 'CORRIDOR_SPRINT'
          ? 0.65
          : 0.92;
    state.heartbeatTimer += dt;
    if (state.heartbeatTimer >= beatInterval) {
      state.heartbeatTimer = 0;
      events.push({
        type: 'heartbeat',
        intensity: state.isUnderBlanket ? 0.9 : 0.55,
      });
    }
  } else {
    state.heartbeatTimer = 0;
  }

  // 5. Afşin AI progression
  const tensionScale = Math.max(
    0.72,
    1 - (state.elapsedSeconds / NIGHT_DURATION_SECONDS) * 0.26
  );

  const afsin = state.afsin;
  afsin.stateTime += dt;

  switch (afsin.location) {
    case 'CAFETERIA': {
      afsin.approachProgress = Math.min(
        1,
        0.15 + (afsin.stateTime / Math.max(0.1, afsin.stateDuration)) * 0.85
      );
      if (afsin.stateTime >= afsin.stateDuration) {
        afsin.location = 'CORRIDOR_TOP';
        afsin.stateTime = 0;
        afsin.stateDuration =
          randRange(cfg.corridorMin, cfg.corridorMax, rng) * tensionScale;
        afsin.approachProgress = 0.1;
        afsin.stepSoundTimer = 0;
        events.push({ type: 'footstep_heavy', intensity: 0.4 });
      }
      break;
    }

    case 'CORRIDOR_TOP': {
      afsin.approachProgress = Math.min(
        1,
        0.1 + (afsin.stateTime / Math.max(0.1, afsin.stateDuration)) * 0.9
      );
      if (afsin.stateTime >= afsin.stateDuration) {
        const roll = rng();
        if (roll < cfg.sprintChance) {
          // Foxy-style CAM 3 sprint!
          afsin.location = 'CORRIDOR_SPRINT';
          afsin.stateTime = 0;
          afsin.stateDuration = cfg.sprintDuration;
          afsin.approachProgress = 0;
          afsin.fromSprint = true;
          afsin.stepSoundTimer = 0;
          events.push({ type: 'footstep_sprint', intensity: 0.85 });
        } else if (roll < cfg.sprintChance + cfg.ventChance) {
          // Ceiling Vent infiltration
          afsin.location = 'VENT_WARNING';
          afsin.stateTime = 0;
          afsin.stateDuration = cfg.ventWarningDuration;
          afsin.approachProgress = 0;
          afsin.stepSoundTimer = 0;
          events.push({ type: 'vent_clank', intensity: 0.9 });
        } else if (roll < cfg.sprintChance + cfg.ventChance + (1 - cfg.sprintChance - cfg.ventChance) * 0.52) {
          // Direct Yellow Door approach (Ayak Ucu)
          afsin.location = 'DOOR_ATTACK';
          afsin.stateTime = 0;
          afsin.stateDuration = cfg.doorWindow * tensionScale;
          afsin.approachProgress = 0;
          afsin.fromSprint = false;
          afsin.stepSoundTimer = 0;
          events.push({ type: 'footstep_heavy', intensity: 0.8 });
        } else {
          // Right bunk passage approach (Sağ Yan)
          afsin.location = 'RIGHT_ATTACK';
          afsin.stateTime = 0;
          afsin.stateDuration = cfg.rightWindow * tensionScale;
          afsin.approachProgress = 0;
          afsin.fromSprint = false;
          afsin.stepSoundTimer = 0;
          events.push({ type: 'footstep_heavy', intensity: 0.8 });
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
        events.push({ type: 'footstep_heavy', intensity: 0.76 });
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
      if (afsin.stepSoundTimer >= 1.25) {
        afsin.stepSoundTimer = 0;
        events.push({
          type: 'vent_clank',
          intensity: 0.65 + afsin.approachProgress * 0.35,
        });
      }
      if (afsin.stateTime >= afsin.stateDuration) {
        afsin.location = 'VENT_INSIDE';
        afsin.stateTime = 0;
        afsin.stateDuration = cfg.ventStayDuration;
        afsin.approachProgress = 0.3;
        afsin.ventHideProgress = 0;
        afsin.ventExposedTime = 0;
        afsin.stepSoundTimer = 0;
        events.push({ type: 'vent_enter', intensity: 1 });
      }
      break;
    }

    case 'VENT_INSIDE': {
      if (state.isUnderBlanket) {
        afsin.ventHideProgress += dt;
        afsin.approachProgress = Math.min(
          1,
          afsin.ventHideProgress / Math.max(0.1, cfg.ventStayDuration)
        );
        afsin.stepSoundTimer += dt;
        if (afsin.stepSoundTimer >= 1.15) {
          afsin.stepSoundTimer = 0;
          events.push({ type: 'footstep_heavy', intensity: 0.9 });
        }
        if (afsin.ventHideProgress >= cfg.ventStayDuration) {
          // Player successfully survived the vent infiltration!
          events.push({ type: 'afsin_depart' });
          state.repelCount += 1;
          afsin.location = 'CAFETERIA';
          afsin.stateTime = 0;
          afsin.stateDuration =
            randRange(cfg.cafeteriaMin, cfg.cafeteriaMax, rng) * tensionScale;
          afsin.approachProgress = 0.1;
          afsin.ventHideProgress = 0;
          afsin.ventExposedTime = 0;
          afsin.stepSoundTimer = 0;
        }
      } else {
        // Player is NOT under the blanket while Afşin is inside from the vent
        // If player already hid and lifted blanket early, punish faster
        const graceLimit =
          afsin.ventHideProgress > 0.35
            ? Math.min(0.65, cfg.ventGraceWindow * 0.35)
            : cfg.ventGraceWindow;
        afsin.ventExposedTime += dt;
        afsin.approachProgress = Math.min(
          1,
          0.35 + (afsin.ventExposedTime / Math.max(0.1, graceLimit)) * 0.65
        );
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
