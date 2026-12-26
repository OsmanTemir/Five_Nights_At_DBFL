import type { AttackRoute, CameraId, DeathReason, Difficulty } from './types';

export const NIGHT_DURATION_SECONDS = 180; // 00:00 -> 06:00 (~3 minutes real time)
export const FLASH_COOLDOWN_SECONDS = 2.5;
export const CAM_STATIC_DURATION_SECONDS = 0.35;
export const JUMPSCARE_DURATION_SECONDS = 1.15;
export const RECOIL_DURATION_SECONDS = 0.45;

export const ASSETS = {
  // Backgrounds (from public/)
  yemekhane: '/yemekhane.jpg',
  koridor: '/koridor.jpg',
  odaCam: '/oda_cam.jpg',
  ayakUcu: '/ayak_ucu.jpg',
  sagYan: '/sag_yan.jpg',
  // Afşin transparent PNG cutouts (from public/)
  afsinYemekhane: '/afsin_yemekhane.png',
  afsinKoridorSag: '/afsin_koridor_sag.png',
  afsinKapi: '/afsin_kapi.png',
  afsinSag: '/afsin_sag.png',
  afsinYukari: '/afsin_yukari.png',
  afsinOn: '/afsin_on.png',
} as const;

export interface CameraMeta {
  id: CameraId;
  shortLabel: string;
  name: string;
  subtitle: string;
  backgroundSrc: string;
}

export const CAMERAS: CameraMeta[] = [
  {
    id: 'CAM1',
    shortLabel: 'CAM 1',
    name: 'Yemekhane',
    subtitle: 'Zemin Kat · Başlangıç',
    backgroundSrc: ASSETS.yemekhane,
  },
  {
    id: 'CAM2',
    shortLabel: 'CAM 2',
    name: 'Koridor',
    subtitle: 'Yurt Katı · Sağ Boşluk & Depar',
    backgroundSrc: ASSETS.koridor,
  },
  {
    id: 'CAM3',
    shortLabel: 'CAM 3',
    name: 'Oda & Tavan Mazgalı',
    subtitle: 'Yurt Odası · Havalandırma',
    backgroundSrc: ASSETS.odaCam,
  },
];

export interface CafeteriaSpotConfig {
  id: number;
  label: string;
  left: string;
  top: string;
  bottom: string;
  height: string;
  filterClass: string;
}

/** 4 safe architectural spots in CAM 1 (Yemekhane) chosen randomly per match / return */
export const CAFETERIA_SPOTS: readonly CafeteriaSpotConfig[] = [
  {
    id: 0,
    label: 'Ön Kolon Dibi',
    left: '48%',
    bottom: '10%',
    top: 'auto',
    height: '34%',
    filterClass: 'afsin-cafe-spot-0',
  },
  {
    id: 1,
    label: 'Sol Arka Servis Tezgahı Yanı',
    left: '38%',
    top: '28%',
    bottom: 'auto',
    height: '21%',
    filterClass: 'afsin-cafe-spot-1',
  },
  {
    id: 2,
    label: 'Orta-Sağ Masaların Arkası',
    left: '61%',
    top: '31%',
    bottom: 'auto',
    height: '23%',
    filterClass: 'afsin-cafe-spot-2',
  },
  {
    id: 3,
    label: 'Sağ Arka Pencere Altı',
    left: '77%',
    top: '29%',
    bottom: 'auto',
    height: '22%',
    filterClass: 'afsin-cafe-spot-3',
  },
] as const;

/** Balanced 3-way attack weights: 35% Ayak Ucu, 35% Sağ Yan, 30% Tavan Mazgalı */
export const ROUTE_WEIGHTS: Record<AttackRoute, number> = {
  door: 0.35,
  right: 0.35,
  vent: 0.3,
};

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  description: string;
  openingGraceSeconds: number;
  cafeteriaMin: number;
  cafeteriaMax: number;
  corridorMin: number;
  corridorMax: number;
  /** Rare chance that a Door route starts with a straight center CAM 2 Sprint */
  rareSprintOnDoorChance: number;
  /** Duration of CAM 2 Sprint run before reaching Ayak Ucu door */
  sprintDuration: number;
  /** Reaction window to flash Afşin at Ayak Ucu door (normal) */
  doorWindow: number;
  /** Reaction window to flash Afşin at Ayak Ucu door (after sprint) */
  sprintDoorWindow: number;
  /** Reaction window to flash Afşin at Sağ Yan bunk */
  rightWindow: number;
  /** Warning clanking duration in ceiling vent (CAM 3) before hanging down */
  ventWarningDuration: number;
  /** Reaction window (3.5-4.0s) once /afsin_yukari.png hangs down before jumpscare */
  ventHangReactionWindow: number;
  /** Time (2.5-3.0s) player must stay under blanket until Afşin climbs away */
  ventHideClearDuration: number;
  /** Battery drain % per second while cameras are open */
  batteryDrainPerSec: number;
  /** Oxygen drain % per second under blanket */
  oxygenDrainPerSec: number;
  /** Oxygen recovery % per second outside blanket */
  oxygenRecoverPerSec: number;
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  kolay: {
    id: 'kolay',
    label: 'Kolay',
    description: 'Daha yavaş hareket, rahat tepki süresi',
    openingGraceSeconds: 10.5,
    cafeteriaMin: 8.5,
    cafeteriaMax: 13.0,
    corridorMin: 6.5,
    corridorMax: 10.0,
    rareSprintOnDoorChance: 0.25,
    sprintDuration: 4.5,
    doorWindow: 6.8,
    sprintDoorWindow: 3.6,
    rightWindow: 6.8,
    ventWarningDuration: 4.0,
    ventHangReactionWindow: 4.0,
    ventHideClearDuration: 2.5,
    batteryDrainPerSec: 1.25,
    oxygenDrainPerSec: 13.5,
    oxygenRecoverPerSec: 24,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    description: 'Dengeli DBFL gecesi, tüm rotalar aktif',
    openingGraceSeconds: 7.5,
    cafeteriaMin: 6.0,
    cafeteriaMax: 9.5,
    corridorMin: 4.8,
    corridorMax: 7.8,
    rareSprintOnDoorChance: 0.32,
    sprintDuration: 3.9,
    doorWindow: 5.6,
    sprintDoorWindow: 3.0,
    rightWindow: 5.6,
    ventWarningDuration: 3.4,
    ventHangReactionWindow: 3.75,
    ventHideClearDuration: 2.75,
    batteryDrainPerSec: 1.5,
    oxygenDrainPerSec: 16.0,
    oxygenRecoverPerSec: 22,
  },
  kabus: {
    id: 'kabus',
    label: 'Kabus',
    description: 'Acımasız Afşin, hızlı şarj ve oksijen tüketimi',
    openingGraceSeconds: 5.0,
    cafeteriaMin: 4.2,
    cafeteriaMax: 7.0,
    corridorMin: 3.5,
    corridorMax: 5.8,
    rareSprintOnDoorChance: 0.4,
    sprintDuration: 3.3,
    doorWindow: 4.4,
    sprintDoorWindow: 2.4,
    rightWindow: 4.4,
    ventWarningDuration: 2.8,
    ventHangReactionWindow: 3.5,
    ventHideClearDuration: 3.0,
    batteryDrainPerSec: 1.8,
    oxygenDrainPerSec: 18.5,
    oxygenRecoverPerSec: 20,
  },
};

export const DEATH_REASON_COPY: Record<
  DeathReason,
  { title: string; detail: string }
> = {
  door: {
    title: 'Kapıdan İçeri Sızdı',
    detail:
      'Afşin sarı kapı aralığından uzandı. Ayak Ucu açısında Flaş patlatarak onu geri kaçır.',
  },
  right: {
    title: 'Ranzanın Yanından Yakaladı',
    detail:
      'Afşin sağ geçitten ranzana eğildi. Sağ Yan açısına dönüp Flaş patlatmalısın.',
  },
  sprint: {
    title: 'Koridor Deparından Kaçamadın',
    detail:
      'CAM 2’de koridor ortasından koşmaya başladığında hemen kamerayı kapatıp Ayak Ucu’na Flaş hazırla.',
  },
  vent: {
    title: 'Tavan Mazgalından Baş Aşağı Sarktı',
    detail:
      'Mazgal tıkırtısı ve CAM 3 uyarısı geldiğinde Flaş işe yaramaz — Yorganı Çek tuşuna basılı tut.',
  },
  oxygen: {
    title: 'Yorgan Altında Nefesin Tükendi',
    detail:
      'Oksijen bittiği için nefes almaya çalıştın ve Afşin tependen saldırdı. Sadece mazgal tehlikesinde saklan.',
  },
};
