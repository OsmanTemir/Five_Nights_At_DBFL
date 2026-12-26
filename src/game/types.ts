export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'jumpscare'
  | 'defeat'
  | 'victory';

export type Difficulty = 'kolay' | 'normal' | 'kabus';

export type BedAngle = 'ayak_ucu' | 'sag_yan';

export type CameraId = 'CAM1' | 'CAM2' | 'CAM3';

export type AttackRoute = 'door' | 'right' | 'vent';

export type AfsinLocation =
  | 'CAFETERIA'
  | 'CORRIDOR_PEEK'
  | 'CORRIDOR_SPRINT'
  | 'DOOR_ATTACK'
  | 'RIGHT_ATTACK'
  | 'VENT_WARNING'
  | 'VENT_HANGING';

export type DeathReason =
  | 'door'
  | 'right'
  | 'sprint'
  | 'vent'
  | 'oxygen';

export type AudioEventType =
  | 'flash'
  | 'flash_repel'
  | 'flash_ineffective'
  | 'cam_open'
  | 'cam_close'
  | 'cam_switch'
  | 'cam_flicker'
  | 'battery_dead'
  | 'footstep_heavy'
  | 'footstep_sprint'
  | 'vent_clank'
  | 'vent_enter'
  | 'afsin_depart'
  | 'blanket_pull'
  | 'blanket_release'
  | 'heartbeat'
  | 'jumpscare'
  | 'victory';

export interface AudioEvent {
  type: AudioEventType;
  intensity?: number;
}

export interface RecoilEffect {
  angle: BedAngle;
  timer: number;
  duration: number;
}

export type CafeteriaSpotIndex = 0 | 1 | 2 | 3;

export interface AfsinState {
  location: AfsinLocation;
  /** Randomly chosen fixed architectural spot in CAM 1 (Yemekhane) */
  cafeteriaSpotIndex: CafeteriaSpotIndex;
  /** Time spent in current state (seconds) */
  stateTime: number;
  /** Duration until next transition or attack completion (seconds) */
  stateDuration: number;
  /** Normalized approach/progress [0..1] */
  approachProgress: number;
  /** Whether current door attack came from a CAM 2 sprint */
  fromSprint: boolean;
  /** Last attack route chosen from CAM 2 (for anti-repeat balancing) */
  lastAttackRoute: AttackRoute | null;
  /** Number of consecutive times lastAttackRoute was selected */
  consecutiveRouteCount: number;
  /** How long player has stayed under blanket while Afşin hangs from vent */
  ventHideProgress: number;
  /** Time player spent exposed while Afşin hangs upside down from vent */
  ventExposedTime: number;
  /** Internal timer for periodic footsteps/clanks */
  stepSoundTimer: number;
}

export interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  /** Real elapsed seconds into the night [0..180] */
  elapsedSeconds: number;
  bedAngle: BedAngle;
  camerasOpen: boolean;
  activeCamera: CameraId;
  /** Phone battery [0..100], drains only while cameras are open */
  battery: number;
  /** Remaining flash cooldown [0..2.5] */
  flashCooldown: number;
  /** Visual white flash burst intensity [0..1] */
  flashIntensity: number;
  /** Remaining camera static flicker timer [0..0.35] */
  camStaticTimer: number;
  /** Whether player is currently holding YORGANI ÇEK */
  isUnderBlanket: boolean;
  /** Breath oxygen [0..100] */
  oxygen: number;
  /** Brief visual warning banner when flash fails on vent threat */
  flashWarningTimer: number;
  /** Heartbeat sound pulse timer */
  heartbeatTimer: number;
  /** Recoil animation state right after repelling Afşin */
  recoilEffect: RecoilEffect | null;
  /** Remaining jumpscare duration before transitioning to defeat modal */
  jumpscareTimer: number;
  /** Cause of death if caught */
  deathReason: DeathReason | null;
  /** Number of times player repelled or evaded Afşin this night */
  repelCount: number;
  /** Afşin single authoritative AI state */
  afsin: AfsinState;
}

export interface StepResult {
  state: GameState;
  events: AudioEvent[];
}

export interface SavedStats {
  completedDifficulties: Difficulty[];
  bestSurvivedSeconds: Record<Difficulty, number>;
  totalVictories: number;
}
