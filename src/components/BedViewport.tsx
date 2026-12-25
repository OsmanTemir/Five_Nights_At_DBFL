import { ChevronLeft, ChevronRight, EyeOff, Monitor, Zap } from 'lucide-react';
import { ASSETS, FLASH_COOLDOWN_SECONDS } from '../game/config';
import type { AfsinState, BedAngle, RecoilEffect } from '../game/types';
import { SceneImage } from './SceneImage';

interface BedViewportProps {
  bedAngle: BedAngle;
  camerasOpen: boolean;
  afsin: AfsinState;
  battery: number;
  flashCooldown: number;
  flashIntensity: number;
  flashWarningTimer: number;
  isUnderBlanket: boolean;
  oxygen: number;
  recoilEffect: RecoilEffect | null;
  onChangeAngle: (angle: BedAngle) => void;
  onTriggerFlash: () => void;
  onOpenCameras: () => void;
  onBlanketChange: (held: boolean) => void;
}

export function BedViewport({
  bedAngle,
  camerasOpen,
  afsin,
  battery,
  flashCooldown,
  flashIntensity,
  flashWarningTimer,
  isUnderBlanket,
  oxygen,
  recoilEffect,
  onChangeAngle,
  onTriggerFlash,
  onOpenCameras,
  onBlanketChange,
}: BedViewportProps) {
  const isFlashed = flashIntensity > 0.16;
  const flashReady = flashCooldown <= 0.01;
  const flashCooldownRatio = Math.min(1, flashCooldown / FLASH_COOLDOWN_SECONDS);
  const camerasDisabled = battery <= 0 || isUnderBlanket;

  const showDoorAfsin =
    afsin.location === 'DOOR_ATTACK' ||
    (recoilEffect !== null && recoilEffect.angle === 'ayak_ucu');
  const isDoorRecoiling =
    recoilEffect !== null && recoilEffect.angle === 'ayak_ucu';

  const showRightAfsin =
    afsin.location === 'RIGHT_ATTACK' ||
    (recoilEffect !== null && recoilEffect.angle === 'sag_yan');
  const isRightRecoiling =
    recoilEffect !== null && recoilEffect.angle === 'sag_yan';

  const showVentRoomThreat = afsin.location === 'VENT_INSIDE' && !isUnderBlanket;

  // Dynamic creep / slide-in transforms based on approachProgress [0..1]
  const doorProgress = isDoorRecoiling ? 0.8 : afsin.approachProgress;
  const doorSlideX = -38 + doorProgress * 38; // slides smoothly out from yellow door crack
  const doorScale = 0.78 + doorProgress * 0.36;

  const rightProgress = isRightRecoiling ? 0.8 : afsin.approachProgress;
  const rightSlideX = 40 - rightProgress * 40; // leans inward from right bunk edge
  const rightRotate = 10 - rightProgress * 8;
  const rightScale = 0.78 + rightProgress * 0.36;

  return (
    <div
      data-testid="bed-viewport"
      data-angle={bedAngle}
      className="relative w-full h-full overflow-hidden bg-[#04060a]"
    >
      {/* Smooth Horizontal Head-Turn Pan Stage (200% width = Ayak Ucu | Sağ Yan) */}
      <div
        className="flex w-[200%] h-full will-change-transform transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform:
            bedAngle === 'ayak_ucu'
              ? 'translate3d(0%, 0, 0)'
              : 'translate3d(-50%, 0, 0)',
        }}
      >
        {/* PANEL 1: AYAK UCU (/ayak_ucu.jpg + /afsin_kapi.png) */}
        <section
          aria-label="Ayak Ucu Bakış Açısı"
          className="relative w-1/2 h-full shrink-0 overflow-hidden"
        >
          <SceneImage
            src={ASSETS.ayakUcu}
            alt="Yurt odası ayak ucu ve sarı kapı"
            fallback="ayak_ucu"
            className="w-full h-full object-cover"
            photoFilterClass={
              isFlashed && bedAngle === 'ayak_ucu'
                ? 'horror-room-grade-flashed'
                : 'horror-room-grade'
            }
          />

          {/* Afşin peeking from yellow door crack */}
          {showDoorAfsin && (
            <div
              data-testid="afsin-door"
              className="pointer-events-none absolute left-[12%] sm:left-[18%] bottom-[4%] h-[76%] w-[44%] sm:w-[34%] flex items-end justify-start"
              style={{
                transform: isDoorRecoiling
                  ? undefined
                  : `translate3d(${doorSlideX}%, 0, 0) scale(${doorScale})`,
                transformOrigin: 'left bottom',
                transition: 'transform 180ms ease-out',
              }}
            >
              <div
                className={`w-full h-full flex items-end ${
                  isDoorRecoiling
                    ? 'animate-afsin-recoil-left'
                    : 'animate-afsin-breathe'
                }`}
              >
                <SceneImage
                  src={ASSETS.afsinKapi}
                  alt="Kapı aralığından bakan Afşin"
                  fallback="afsin_kapi"
                  className="max-h-full max-w-full object-contain opacity-92"
                  photoFilterClass={
                    isFlashed && bedAngle === 'ayak_ucu'
                      ? 'afsin-env-flashed'
                      : 'afsin-env-shadow'
                  }
                />
              </div>
            </div>
          )}

          {/* In-room ceiling vent infiltration threat */}
          {showVentRoomThreat && bedAngle === 'ayak_ucu' && (
            <div
              data-testid="afsin-vent-room"
              className="pointer-events-none absolute inset-x-0 bottom-[6%] h-[78%] flex items-end justify-center"
              style={{
                transform: `scale(${0.82 + afsin.approachProgress * 0.42})`,
                transition: 'transform 200ms ease-out',
              }}
            >
              <SceneImage
                src={ASSETS.afsinOn}
                alt="Odadaki Afşin"
                fallback="afsin_on"
                className="max-h-full max-w-[46%] object-contain animate-afsin-breathe opacity-92"
                photoFilterClass={
                  isFlashed ? 'afsin-env-flashed' : 'afsin-env-shadow'
                }
              />
            </div>
          )}
        </section>

        {/* PANEL 2: SAĞ YAN (/sag_yan.jpg + /afsin_sag.png) */}
        <section
          aria-label="Sağ Yan Bakış Açısı"
          className="relative w-1/2 h-full shrink-0 overflow-hidden"
        >
          <SceneImage
            src={ASSETS.sagYan}
            alt="İki ranza arasındaki sağ geçit"
            fallback="sag_yan"
            className="w-full h-full object-cover"
            photoFilterClass={
              isFlashed && bedAngle === 'sag_yan'
                ? 'horror-room-grade-flashed'
                : 'horror-room-grade'
            }
          />

          {/* Afşin leaning from right bunk edge */}
          {showRightAfsin && (
            <div
              data-testid="afsin-right"
              className="pointer-events-none absolute right-[8%] sm:right-[14%] bottom-[2%] h-[78%] w-[46%] sm:w-[36%] flex items-end justify-end"
              style={{
                transform: isRightRecoiling
                  ? undefined
                  : `translate3d(${rightSlideX}%, 0, 0) rotate(${rightRotate}deg) scale(${rightScale})`,
                transformOrigin: 'right bottom',
                transition: 'transform 180ms ease-out',
              }}
            >
              <div
                className={`w-full h-full flex items-end justify-end ${
                  isRightRecoiling
                    ? 'animate-afsin-recoil-right'
                    : 'animate-afsin-breathe'
                }`}
              >
                <SceneImage
                  src={ASSETS.afsinSag}
                  alt="Ranzanın yanından eğilen Afşin"
                  fallback="afsin_sag"
                  className="max-h-full max-w-full object-contain opacity-92"
                  photoFilterClass={
                    isFlashed && bedAngle === 'sag_yan'
                      ? 'afsin-env-flashed'
                      : 'afsin-env-shadow'
                  }
                />
              </div>
            </div>
          )}

          {showVentRoomThreat && bedAngle === 'sag_yan' && (
            <div
              data-testid="afsin-vent-room"
              className="pointer-events-none absolute inset-x-0 bottom-[6%] h-[78%] flex items-end justify-center"
              style={{
                transform: `scale(${0.82 + afsin.approachProgress * 0.42})`,
                transition: 'transform 200ms ease-out',
              }}
            >
              <SceneImage
                src={ASSETS.afsinOn}
                alt="Odadaki Afşin"
                fallback="afsin_on"
                className="max-h-full max-w-[46%] object-contain animate-afsin-breathe opacity-92"
                photoFilterClass={
                  isFlashed ? 'afsin-env-flashed' : 'afsin-env-shadow'
                }
              />
            </div>
          )}
        </section>
      </div>

      {/* Atmospheric Scanlines + Subtle Grain + Vignette */}
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />
      <div className="pointer-events-none absolute inset-0 horror-vignette" />

      {/* Camera Flash Blinding White Burst Overlay */}
      {flashIntensity > 0.01 && (
        <div
          data-testid="flash-overlay"
          className="pointer-events-none absolute inset-0 z-20 bg-white"
          style={{ opacity: Math.min(0.95, flashIntensity * 0.92) }}
        />
      )}

      {/* Subtle Current Angle Label (unboxed clean typographic metadata) */}
      {!isUnderBlanket && (
        <div className="pointer-events-none absolute top-16 sm:top-20 left-3 sm:left-5 z-20 text-xs font-mono-tech tracking-[0.2em] text-slate-300/80 uppercase">
          {bedAngle === 'ayak_ucu'
            ? 'Yatak · Ayak Ucu (Sarı Kapı)'
            : 'Yatak · Sağ Yan (Ranza Geçidi)'}
        </div>
      )}

      {/* Ineffective flash warning during vent attack */}
      {flashWarningTimer > 0 && !isUnderBlanket && (
        <div
          role="alert"
          className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 z-30 bg-red-950/95 border border-red-500/80 px-4 py-2 text-center shadow-2xl"
        >
          <p className="font-display text-sm sm:text-base tracking-wider text-red-100 uppercase">
            Flaş Mazgalda İşe Yaramaz · Yorganı Çek!
          </p>
        </div>
      )}

      {/* EMERGENCY BLANKET OVERLAY (YORGANI ÇEK) */}
      {isUnderBlanket && (
        <div
          data-testid="blanket-overlay"
          className="pointer-events-none absolute inset-0 z-30 blanket-weave flex flex-col items-center justify-center px-6"
        >
          <div
            className="absolute inset-0 animate-heartbeat"
            style={{
              background:
                oxygen < 35
                  ? 'radial-gradient(circle at center, transparent 15%, rgba(185, 28, 28, 0.55) 100%)'
                  : 'radial-gradient(circle at center, transparent 22%, rgba(0, 0, 0, 0.92) 100%)',
            }}
          />
          <div className="relative z-10 text-center max-w-sm">
            <p className="font-display text-lg sm:text-2xl tracking-[0.18em] text-slate-200 uppercase">
              Yorganın Altındasın
            </p>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
              {afsin.location === 'VENT_INSIDE'
                ? 'Sesini çıkarma... Ayak seslerinin uzaklaşmasını bekle.'
                : 'Nefesini tutuyorsun. Çıkmak için Yorganı Çek tuşunu bırak.'}
            </p>
          </div>
        </div>
      )}

      {/* EDGE PAN BUTTONS (Large Thumb Targets for Landscape Mobile) */}
      {!camerasOpen && !isUnderBlanket && bedAngle === 'ayak_ucu' && (
        <button
          type="button"
          onClick={() => onChangeAngle('sag_yan')}
          aria-label="Sağ Yan Açısına Bak"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 min-w-[54px] sm:min-w-[68px] min-h-[96px] sm:min-h-[120px] px-2.5 flex flex-col items-center justify-center gap-1 bg-[#080c14]/78 hover:bg-slate-800/90 border border-slate-600/70 text-slate-100 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronRight className="w-7 h-7" aria-hidden="true" />
          <span className="font-display text-xs tracking-[0.14em] uppercase">
            Sağ Yan
          </span>
        </button>
      )}

      {!camerasOpen && !isUnderBlanket && bedAngle === 'sag_yan' && (
        <button
          type="button"
          onClick={() => onChangeAngle('ayak_ucu')}
          aria-label="Ayak Ucu Açısına Bak"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 min-w-[54px] sm:min-w-[68px] min-h-[96px] sm:min-h-[120px] px-2.5 flex flex-col items-center justify-center gap-1 bg-[#080c14]/78 hover:bg-slate-800/90 border border-slate-600/70 text-slate-100 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-7 h-7" aria-hidden="true" />
          <span className="font-display text-xs tracking-[0.14em] uppercase">
            Ayak Ucu
          </span>
        </button>
      )}

      {/* BOTTOM ERGONOMIC THUMB ACTION DOCK */}
      {!camerasOpen && (
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 px-3 sm:px-6 pb-3 sm:pb-4">
        <div className="max-w-3xl mx-auto flex items-end justify-between gap-2.5 sm:gap-4">
          {/* LEFT: YORGANI ÇEK (Hold Button) */}
          <button
            type="button"
            data-testid="btn-blanket"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              onBlanketChange(true);
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              onBlanketChange(false);
            }}
            onPointerCancel={() => onBlanketChange(false)}
            onLostPointerCapture={() => onBlanketChange(false)}
            aria-label="Yorganı Çek (Basılı Tut)"
            aria-pressed={isUnderBlanket}
            className={`pointer-events-auto min-h-[54px] sm:min-h-[58px] px-3.5 sm:px-5 flex items-center justify-center gap-2 border font-display text-sm sm:text-base tracking-[0.12em] uppercase transition-all whitespace-nowrap cursor-pointer select-none ${
              isUnderBlanket
                ? 'bg-sky-900/95 border-sky-300 text-white scale-[0.98]'
                : 'bg-[#080d16]/90 border-slate-600/80 text-slate-100 hover:border-sky-400/70'
            }`}
          >
            <EyeOff className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
            <span>{isUnderBlanket ? 'Basılı Tutuluyor' : 'Yorganı Çek'}</span>
          </button>

          {/* CENTER: KAMERALAR Toggle */}
          <button
            type="button"
            data-testid="btn-cameras"
            disabled={camerasDisabled}
            onClick={onOpenCameras}
            aria-label={battery <= 0 ? 'Kameralar Şarj Bitti' : 'Kameraları Aç'}
            className={`pointer-events-auto flex-1 max-w-[260px] min-h-[54px] sm:min-h-[58px] px-4 flex items-center justify-center gap-2 border font-display text-sm sm:text-base tracking-[0.14em] uppercase transition-all whitespace-nowrap ${
              camerasDisabled
                ? 'bg-[#090b10]/70 border-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-[#0b121c]/92 border-slate-500/80 text-slate-100 hover:bg-slate-800/95 active:scale-[0.98] cursor-pointer'
            }`}
          >
            <Monitor className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
            <span>{battery <= 0 ? 'Şarj Bitti' : 'Kameralar'}</span>
          </button>

          {/* RIGHT: FLAŞ (0 Battery Cost, 2.5s Cooldown) */}
          <button
            type="button"
            data-testid="btn-flash"
            disabled={!flashReady || isUnderBlanket}
            onClick={onTriggerFlash}
            aria-label={
              flashReady
                ? 'Flaş Patlat'
                : `Flaş doluyor ${flashCooldown.toFixed(1)} saniye`
            }
            className={`pointer-events-auto relative overflow-hidden min-w-[110px] sm:min-w-[136px] min-h-[54px] sm:min-h-[58px] px-4 sm:px-5 flex items-center justify-center gap-2 border font-display text-sm sm:text-base tracking-[0.14em] uppercase transition-all whitespace-nowrap ${
              flashReady && !isUnderBlanket
                ? 'bg-amber-500/92 hover:bg-amber-400 border-amber-200 text-slate-950 font-bold active:scale-95 cursor-pointer shadow-lg'
                : 'bg-[#0a0e16]/90 border-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            {/* Cooldown refill progress bar */}
            {!flashReady && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-amber-500/25 transition-[width] duration-75"
                style={{ width: `${(1 - flashCooldownRatio) * 100}%` }}
              />
            )}
            <Zap className="relative z-10 w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
            <span className="relative z-10 font-mono-tech">
              {flashReady ? 'FLAŞ' : `${flashCooldown.toFixed(1)}s`}
            </span>
          </button>
        </div>
      </div>
      )}
    </div>
  );
}
