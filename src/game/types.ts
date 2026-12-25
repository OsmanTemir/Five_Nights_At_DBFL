export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'jumpscare'
  | 'defeat'
  | 'victory';

export type Difficulty = 'kolay' | 'normal' | 'kabus';

export type BedAngle = 'ayak_ucu' | 'sag_yan';

export type CameraId = 'CAM1' | 'CAM2' | 'CAM3' | 'CAM4';

export type AfsinLocation =
  | 'CAFETERIA'
  | 'CORRIDOR_TOP'
  | 'CORRIDOR_SPRINT'
  | 'DOOR_ATTACK'
  | 'RIGHT_ATTACK'
  | 'VENT_WARNING'
  | 'VENT_INSIDE';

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

export interface AfsinState {
  location: AfsinLocation;
  /** Time spent in current state (seconds) */
  stateTime: number;
  /** Duration until next transition or attack completion (seconds) */
  stateDuration: number;
  /** Normalized approach/progress [0..1] used for scaling and creeping animations */
  approachProgress: number;
  /** Whether current door attack came from a CAM 3 sprint */
  fromSprint: boolean;
  /** How long Afşin has been pacing inside the room while player hides under blanket */
  ventHideProgress: number;
  /** Time player spent exposed during VENT_INSIDE */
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
  /** Brief static burst when opening or switching cameras [0..1] */
  camStaticIntensity: number;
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
  /** Afşin AI state */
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
