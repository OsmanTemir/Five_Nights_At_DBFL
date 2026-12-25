import type { CameraId, Difficulty } from './types';

export const NIGHT_DURATION_SECONDS = 180; // 00:00 -> 06:00 (~3 minutes real time)
export const FLASH_COOLDOWN_SECONDS = 2.5;
export const JUMPSCARE_DURATION_SECONDS = 1.15;
export const RECOIL_DURATION_SECONDS = 0.48;

export const ASSETS = {
  // Backgrounds (from public/)
  yemekhane: '/yemekhane.jpg',
  koridor: '/koridor.jpg',
  odaCam: '/oda_cam.jpg',
  ayakUcu: '/ayak_ucu.jpg',
  sagYan: '/sag_yan.jpg',
  // Afşin transparent PNG cutouts (from public/)
  afsinYemekhane: '/afsin_yemekhane.png',
  afsinKoridor: '/afsin_koridor.png',
  afsinKapi: '/afsin_kapi.png',
  afsinSag: '/afsin_sag.png',
  afsinOn: '/afsin_on.png',
} as const;

export interface CameraMeta {
  id: CameraId;
  shortLabel: string;
  name: string;
  subtitle: string;
  backgroundSrc: string;
  mapX: number;
  mapY: number;
}

export const CAMERAS: CameraMeta[] = [
  {
    id: 'CAM1',
    shortLabel: 'CAM 1',
    name: 'Yemekhane',
    subtitle: 'Zemin Kat · Başlangıç',
    backgroundSrc: ASSETS.yemekhane,
    mapX: 16,
    mapY: 74,
  },
  {
    id: 'CAM2',
    shortLabel: 'CAM 2',
    name: 'Koridor Başı',
    subtitle: 'Yurt Katı · Merdiven Çıkışı',
    backgroundSrc: ASSETS.koridor,
    mapX: 48,
    mapY: 56,
  },
  {
    id: 'CAM3',
    shortLabel: 'CAM 3',
    name: 'Koridor Depar Hattı',
    subtitle: 'Uzun Koridor · Kapı Önü',
    backgroundSrc: ASSETS.koridor,
    mapX: 74,
    mapY: 36,
  },
  {
    id: 'CAM4',
    shortLabel: 'CAM 4',
    name: 'Oda & Tavan Mazgalı',
    subtitle: 'Yurt Odası · Havalandırma',
    backgroundSrc: ASSETS.odaCam,
    mapX: 78,
    mapY: 76,
  },
];

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  description: string;
  /** Seconds Afşin waits at start before first move */
  openingGraceSeconds: number;
  /** Base seconds spent in Cafeteria */
  cafeteriaMin: number;
  cafeteriaMax: number;
  /** Base seconds spent in Corridor Top */
  corridorMin: number;
  corridorMax: number;
  /** Probability of choosing CAM 3 Sprint from Corridor Top */
  sprintChance: number;
  /** Probability of choosing Ceiling Vent from Corridor Top */
  ventChance: number;
  /** Duration of CAM 3 Sprint run before hitting Ayak Ucu door */
  sprintDuration: number;
  /** Time window to flash Afşin at Ayak Ucu door (normal arrival) */
  doorWindow: number;
  /** Time window to flash Afşin at Ayak Ucu door (after sprint) */
  sprintDoorWindow: number;
  /** Time window to flash Afşin at Sağ Yan bunk */
  rightWindow: number;
  /** Warning clanking time in ceiling vent before dropping in */
  ventWarningDuration: number;
  /** Grace time to pull blanket once Afşin drops from vent */
  ventGraceWindow: number;
  /** How long player must stay under blanket until Afşin leaves */
  ventStayDuration: number;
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
    description: 'Daha yavaş hareket, uzun tepki süresi',
    openingGraceSeconds: 11,
    cafeteriaMin: 9,
    cafeteriaMax: 14,
    corridorMin: 7,
    corridorMax: 11,
    sprintChance: 0.22,
    ventChance: 0.24,
    sprintDuration: 4.8,
    doorWindow: 7.2,
    sprintDoorWindow: 3.6,
    rightWindow: 7.0,
    ventWarningDuration: 4.8,
    ventGraceWindow: 2.6,
    ventStayDuration: 3.6,
    batteryDrainPerSec: 1.25,
    oxygenDrainPerSec: 13.5,
    oxygenRecoverPerSec: 24,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    description: 'Dengeli DBFL gecesi, ani deparlar',
    openingGraceSeconds: 8,
    cafeteriaMin: 6.5,
    cafeteriaMax: 10.5,
    corridorMin: 5,
    corridorMax: 8.5,
    sprintChance: 0.28,
    ventChance: 0.28,
    sprintDuration: 4.1,
    doorWindow: 5.8,
    sprintDoorWindow: 2.9,
    rightWindow: 5.5,
    ventWarningDuration: 4.0,
    ventGraceWindow: 2.1,
    ventStayDuration: 4.2,
    batteryDrainPerSec: 1.5,
    oxygenDrainPerSec: 16.0,
    oxygenRecoverPerSec: 22,
  },
  kabus: {
    id: 'kabus',
    label: 'Kabus',
    description: 'Acımasız Afşin, hızlı şarj ve oksijen tüketimi',
    openingGraceSeconds: 5.5,
    cafeteriaMin: 4.5,
    cafeteriaMax: 7.5,
    corridorMin: 3.5,
    corridorMax: 6.2,
    sprintChance: 0.34,
    ventChance: 0.32,
    sprintDuration: 3.4,
    doorWindow: 4.5,
    sprintDoorWindow: 2.3,
    rightWindow: 4.3,
    ventWarningDuration: 3.2,
    ventGraceWindow: 1.65,
    ventStayDuration: 4.7,
    batteryDrainPerSec: 1.8,
    oxygenDrainPerSec: 18.5,
    oxygenRecoverPerSec: 20,
  },
};

export const DEATH_REASON_COPY: Record<
  import('./types').DeathReason,
  { title: string; detail: string }
> = {
  door: {
    title: 'Kapıdan İçeri Sızdı',
    detail: 'Afşin sarı kapı aralığından yaklaştı. Ayak Ucu açısında Flaş patlatarak onu geri kaçır.',
  },
  right: {
    title: 'Ranzanın Yanından Yakaladı',
    detail: 'Afşin sağ geçitten ranzana eğildi. Sağ Yan açısına dönüp Flaş patlatmalısın.',
  },
  sprint: {
    title: 'Koridor Deparından Kaçamadın',
    detail: 'CAM 3’te koşmaya başladığında hemen kamerayı kapatıp Ayak Ucu’na Flaş hazırla.',
  },
  vent: {
    title: 'Tavan Mazgalından İndi',
    detail: 'Metal tıkırtı ve CAM 4 mazgal uyarısı duyduğunda Flaş işe yaramaz — Yorganı Çek tuşuna basılı tut.',
  },
  oxygen: {
    title: 'Yorgan Altında Nefesin Tükendi',
    detail: 'Oksijen bittiği için nefes almaya çalıştın ve Afşin yerini buldu. Sadece mazgal tehlikesinde saklan.',
  },
};
