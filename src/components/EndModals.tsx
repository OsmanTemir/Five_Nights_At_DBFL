import { Home, Play, RotateCcw, Sun } from 'lucide-react';
import { ASSETS, DEATH_REASON_COPY, DIFFICULTY_CONFIGS } from '../game/config';
import { formatNightTime } from '../game/engine';
import type { DeathReason, Difficulty } from '../game/types';
import { SceneImage } from './SceneImage';

export function JumpscareOverlay({
  deathReason,
}: {
  deathReason: DeathReason | null;
}) {
  const isUpsideDown = deathReason === 'vent' || deathReason === 'oxygen';

  return (
    <div
      data-testid="jumpscare-overlay"
      data-jumpscare-mode={isUpsideDown ? 'upside_down' : 'front'}
      className="fixed inset-0 z-[60] bg-black flex items-center justify-center overflow-hidden"
    >
      {/* Red/White Strobe Backing */}
      <div className="absolute inset-0 bg-red-950/55 animate-static-jitter" />
      <div
        className={`relative w-full h-full flex justify-center ${
          isUpsideDown
            ? 'items-start animate-jumpscare-upside-down'
            : 'items-center animate-jumpscare'
        }`}
      >
        <SceneImage
          src={isUpsideDown ? ASSETS.afsinYukari : ASSETS.afsinOn}
          alt="Afşin yakaladı!"
          fallback={isUpsideDown ? 'afsin_yukari' : 'afsin_on'}
          className="h-[104%] w-auto max-w-none object-contain contrast-150 brightness-110 drop-shadow-[0_0_45px_rgba(220,38,38,0.8)]"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-70" />
    </div>
  );
}

interface PauseModalProps {
  difficulty: Difficulty;
  elapsedSeconds: number;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function PauseModal({
  difficulty,
  elapsedSeconds,
  onResume,
  onRestart,
  onMainMenu,
}: PauseModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Oyun Duraklatıldı"
      className="fixed inset-0 z-[60] bg-black/82 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm max-h-[92dvh] overflow-y-auto bg-[#080c14] border border-slate-700/80 p-4 sm:p-6 shadow-2xl">
        <h2 className="font-display text-[clamp(18px,2.8vw,24px)] tracking-[0.14em] text-slate-100 uppercase">
          Duraklatıldı
        </h2>
        <p className="mt-1 text-xs font-mono-tech text-slate-400">
          {DIFFICULTY_CONFIGS[difficulty].label} · Saat {formatNightTime(elapsedSeconds)}
        </p>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="h-[clamp(38px,10dvh,48px)] w-full bg-red-600 hover:bg-red-500 text-white font-display text-[clamp(14px,2vw,18px)] tracking-[0.12em] uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Devam Et</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="h-[clamp(36px,9.5dvh,44px)] w-full bg-[#0e1522] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Geceyi Yeniden Başlat</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="h-[clamp(36px,9.5dvh,44px)] w-full bg-transparent hover:bg-slate-900 border border-slate-800 text-slate-300 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ana Menü</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface DefeatModalProps {
  difficulty: Difficulty;
  elapsedSeconds: number;
  repelCount: number;
  deathReason: DeathReason | null;
  onRetry: () => void;
  onMainMenu: () => void;
}

export function DefeatModal({
  difficulty,
  elapsedSeconds,
  repelCount,
  deathReason,
  onRetry,
  onMainMenu,
}: DefeatModalProps) {
  const info = deathReason
    ? DEATH_REASON_COPY[deathReason]
    : DEATH_REASON_COPY.door;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Yakalandın"
      className="fixed inset-0 z-[60] bg-[#040508]/95 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#090d15] border border-red-800/70 p-4 sm:p-6 shadow-2xl">
        <span className="font-mono-tech text-[clamp(10px,1.3vw,12px)] tracking-[0.2em] text-red-400 uppercase">
          Oyun Bitti
        </span>
        <h2 className="mt-0.5 font-display text-[clamp(22px,3.2vw,30px)] tracking-[0.1em] text-white uppercase">
          Afşin Seni Yakaladı
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm font-semibold text-red-200">{info.title}</p>
        <p className="mt-1 text-xs text-slate-400 leading-snug">
          {info.detail}
        </p>

        <div className="mt-3.5 grid grid-cols-3 gap-2 border-y border-slate-800 py-2.5">
          <div>
            <span className="block text-[10px] tracking-wider text-slate-500 uppercase">
              Ulaşılan Saat
            </span>
            <span className="font-mono-tech text-base sm:text-lg font-bold text-slate-100">
              {formatNightTime(elapsedSeconds)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] tracking-wider text-slate-500 uppercase">
              Savunma
            </span>
            <span className="font-mono-tech text-base sm:text-lg font-bold text-slate-100">
              {repelCount}
            </span>
          </div>
          <div>
            <span className="block text-[10px] tracking-wider text-slate-500 uppercase">
              Zorluk
            </span>
            <span className="text-xs sm:text-sm font-semibold text-slate-200">
              {DIFFICULTY_CONFIGS[difficulty].label}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            data-start="true"
            onClick={onRetry}
            className="flex-1 h-[clamp(38px,10dvh,48px)] bg-red-600 hover:bg-red-500 text-white font-display text-[clamp(14px,2vw,18px)] tracking-[0.12em] uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Tekrar Dene</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="h-[clamp(38px,10dvh,48px)] px-3.5 bg-[#101724] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ana Menü</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface VictoryModalProps {
  difficulty: Difficulty;
  battery: number;
  repelCount: number;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export function VictoryModal({
  difficulty,
  battery,
  repelCount,
  onPlayAgain,
  onMainMenu,
}: VictoryModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sabah Oldu - Kazandın"
      className="fixed inset-0 z-[60] bg-gradient-to-b from-[#0b1526] via-[#101827] to-[#06090f] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#0a101b]/95 border border-amber-400/50 p-4 sm:p-6 shadow-2xl text-center">
        <div className="inline-flex items-center justify-center w-10 h-10 bg-amber-500/15 border border-amber-400/40 text-amber-300 mb-2">
          <Sun className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="font-mono-tech text-[clamp(28px,5vw,44px)] font-bold tracking-widest text-amber-200 leading-none">
          06:00
        </div>
        <h2 className="mt-1.5 font-display text-[clamp(18px,2.8vw,28px)] tracking-[0.12em] text-white uppercase">
          Sabah Oldu · Hayatta Kaldın
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          DBFL yurdunda geceyi Afşin’e yakalanmadan atlattın.
        </p>

        <div className="mt-3.5 grid grid-cols-3 gap-2 border-y border-slate-800 py-2.5 text-left">
          <div>
            <span className="block text-[10px] tracking-wider text-slate-500 uppercase">
              Kalan Şarj
            </span>
            <span className="font-mono-tech text-base sm:text-lg font-bold text-emerald-300">
              %{Math.ceil(battery)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] tracking-wider text-slate-500 uppercase">
              Püskürtme
            </span>
            <span className="font-mono-tech text-base sm:text-lg font-bold text-slate-100">
              {repelCount}
            </span>
          </div>
          <div>
            <span className="block text-[10px] tracking-wider text-slate-500 uppercase">
              Zorluk
            </span>
            <span className="text-xs sm:text-sm font-semibold text-amber-200">
              {DIFFICULTY_CONFIGS[difficulty].label}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex-1 h-[clamp(38px,10dvh,48px)] bg-amber-500 hover:bg-amber-400 text-slate-950 font-display text-[clamp(14px,2vw,18px)] font-bold tracking-[0.12em] uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Yeni Gece</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="h-[clamp(38px,10dvh,48px)] px-3.5 bg-[#101724] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ana Menü</span>
          </button>
        </div>
      </div>
    </div>
  );
}
