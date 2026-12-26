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

  // New upside-down ceiling vent hanging state — visible regardless of bed angle!
  const showVentHanging = afsin.location === 'VENT_HANGING' && !isUnderBlanket;

  // AYAK UCU: Peeks inward from the RIGHT edge of the masked yellow door frame
  const doorProgress = isDoorRecoiling ? 0.85 : afsin.approachProgress;
  const doorSlideX = 72 - doorProgress * 62;
  const doorLeanDeg = -2 - doorProgress * 5;

  // SAĞ YAN: Anchored strictly to FAR RIGHT edge (right: 0, bottom: 0, height: 75%)
  const rightProgress = isRightRecoiling ? 0.85 : afsin.approachProgress;
  const rightSlideX = 62 - rightProgress * 54;
  const rightLeanDeg = -3 - rightProgress * 7;

  // ÜST RANZA DIŞINDAN BAŞ AŞAĞI SARKMA: Drops from translateY(-100%) to translateY(-40%)
  const ventDropY = -100 + afsin.approachProgress * 60;

  return (
    <div
      data-testid="bed-viewport"
      data-angle={bedAngle}
      className="relative w-screen h-dvh overflow-hidden bg-[#04060a]"
    >
      {/* Smooth Horizontal Head-Turn Pan Stage (200vw = Ayak Ucu | Sağ Yan) */}
      <div
        className="flex w-[200%] h-full will-change-transform transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform:
            bedAngle === 'ayak_ucu'
              ? 'translate3d(0%, 0, 0)'
              : 'translate3d(-50%, 0, 0)',
        }}
      >
        {/* PANEL 1: AYAK UCU (/ayak_ucu.jpg + masked /afsin_kapi.png in yellow door frame) */}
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

          {/* Masked Yellow Door Frame Box: left 30%, top 33%, width 24%, height 28%, overflow: hidden */}
          <div
            data-testid="door-mask"
            className="pointer-events-none absolute overflow-hidden"
            style={{
              left: '30%',
              top: '33%',
              width: '24%',
              height: '28%',
            }}
          >
            {showDoorAfsin && (
              <div
                data-testid="afsin-door"
                className="w-full h-full flex items-end justify-end"
                style={{
                  transform: isDoorRecoiling
                    ? undefined
                    : `translate3d(${doorSlideX}%, 0, 0) rotate(${doorLeanDeg}deg)`,
                  transformOrigin: 'right bottom',
                  transition: 'transform 180ms ease-out',
                }}
              >
                <div
                  className={`w-full h-full flex items-end justify-end ${
                    isDoorRecoiling
                      ? 'animate-afsin-recoil-right'
                      : 'animate-afsin-breathe'
                  }`}
                >
                  <SceneImage
                    src={ASSETS.afsinKapi}
                    alt="Kapı aralığından bakan Afşin"
                    fallback="afsin_kapi"
                    className="max-h-full max-w-full object-contain object-right-bottom opacity-95"
                    photoFilterClass={
                      isFlashed && bedAngle === 'ayak_ucu'
                        ? 'afsin-env-flashed'
                        : 'afsin-env-shadow'
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* Üst Ranza Siyah Dış Demiri Hizası (top: 26.5%, left: 44%, width: 16%, height: 32%) — Baş Aşağı Sarkan Afşin */}
          {showVentHanging && (
            <div
              data-testid="afsin-vent-hanging-ayak"
              className="pointer-events-none absolute z-10 overflow-hidden afsin-vent-hang-shadow"
              style={{
                top: '26.5%',
                left: '44%',
                transform: 'translateX(-50%)',
                width: '16%',
                height: '32%',
              }}
            >
              <div
                className="w-full"
                style={{
                  transform: `translate3d(0, ${ventDropY}%, 0)`,
                  transition: 'transform 160ms ease-out',
                }}
              >
                <div className="w-full animate-afsin-hang">
                  <SceneImage
                    src={ASSETS.afsinYukari}
                    alt="Üst ranzanın dışından baş aşağı sarkan Afşin"
                    fallback="afsin_yukari"
                    className="block w-full h-auto"
                    photoFilterClass={
                      isFlashed && bedAngle === 'ayak_ucu'
                        ? 'afsin-env-flashed'
                        : 'afsin-vent-hang-grade'
                    }
                  />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 afsin-vent-hang-shadow"
              />
            </div>
          )}
        </section>

        {/* PANEL 2: SAĞ YAN (/sag_yan.jpg + masked /afsin_sag.png on FAR RIGHT edge) */}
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

          {/* Masked Far-Right Bunk Edge Box: right: 0, bottom: 0, height: 75%, overflow: hidden */}
          <div
            data-testid="right-bunk-mask"
            className="pointer-events-none absolute overflow-hidden"
            style={{
              right: '0%',
              bottom: '0%',
              height: '75%',
              width: '32%',
            }}
          >
            {showRightAfsin && (
              <div
                data-testid="afsin-right"
                className="w-full h-full flex items-end justify-end"
                style={{
                  transform: isRightRecoiling
                    ? undefined
                    : `translate3d(${rightSlideX}%, 0, 0) rotate(${rightLeanDeg}deg)`,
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
                    alt="Ranzanın sağ kenarından eğilen Afşin"
                    fallback="afsin_sag"
                    className="max-h-full max-w-full object-contain object-right-bottom opacity-95"
                    photoFilterClass={
                      isFlashed && bedAngle === 'sag_yan'
                        ? 'afsin-env-flashed'
                        : 'afsin-env-shadow'
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* Üst Ranza Dış Kenarı Hizası (top: 14%, left: 55%) — Baş Aşağı Sarkan Afşin */}
          {showVentHanging && (
            <div
              data-testid="afsin-vent-hanging-sag"
              className="pointer-events-none absolute z-10 overflow-hidden afsin-vent-hang-shadow"
              style={{
                top: '14%',
                left: '55%',
                transform: 'translateX(-50%)',
                width: '16%',
                height: '32%',
              }}
            >
              <div
                className="w-full"
                style={{
                  transform: `translate3d(0, ${ventDropY}%, 0)`,
                  transition: 'transform 160ms ease-out',
                }}
              >
                <div className="w-full animate-afsin-hang">
                  <SceneImage
                    src={ASSETS.afsinYukari}
                    alt="Üst ranzanın dışından baş aşağı sarkan Afşin"
                    fallback="afsin_yukari"
                    className="block w-full h-auto"
                    photoFilterClass={
                      isFlashed && bedAngle === 'sag_yan'
                        ? 'afsin-env-flashed'
                        : 'afsin-vent-hang-grade'
                    }
                  />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 afsin-vent-hang-shadow"
              />
            </div>
          )}
        </section>
      </div>

      {/* Atmospheric Scanlines + Vignette */}
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-38" />
      <div className="pointer-events-none absolute inset-0 horror-vignette" />

      {/* Camera Flash Blinding White Burst Overlay */}
      {flashIntensity > 0.01 && (
        <div
          data-testid="flash-overlay"
          className="pointer-events-none absolute inset-0 z-25 bg-white"
          style={{ opacity: Math.min(0.95, flashIntensity * 0.92) }}
        />
      )}

      {/* Subtle Angle Label strictly below slim TopHud */}
      {!camerasOpen && !isUnderBlanket && (
        <div className="pointer-events-none absolute top-[clamp(36px,9.5dvh,52px)] left-3 z-20 text-[clamp(9px,1.25vw,11px)] font-mono-tech tracking-[0.18em] text-slate-300/75 uppercase">
          {bedAngle === 'ayak_ucu'
            ? 'Ayak Ucu · Sarı Kapı'
            : 'Sağ Yan · Ranza Geçidi'}
        </div>
      )}

      {/* Ineffective flash warning during vent attack */}
      {flashWarningTimer > 0 && !isUnderBlanket && (
        <div
          role="alert"
          className="pointer-events-none absolute top-[15dvh] left-1/2 -translate-x-1/2 z-30 bg-red-950/90 border border-red-500/80 px-3.5 py-1.5 text-center shadow-2xl"
        >
          <p className="font-display text-[clamp(11px,1.7vw,14px)] tracking-wider text-red-100 uppercase whitespace-nowrap">
            Flaş Mazgalda İşe Yaramaz · Yorganı Çek!
          </p>
        </div>
      )}

      {/* EMERGENCY BLANKET OVERLAY (YORGANI ÇEK) */}
      {isUnderBlanket && (
        <div
          data-testid="blanket-overlay"
          className="pointer-events-none absolute inset-0 z-25 blanket-weave flex flex-col items-center justify-center px-6"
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
            <p className="font-display text-[clamp(16px,2.8vw,24px)] tracking-[0.18em] text-slate-200 uppercase">
              Yorganın Altındasın
            </p>
            <p className="mt-1 text-[clamp(11px,1.5vw,14px)] text-slate-400">
              {afsin.location === 'VENT_HANGING'
                ? 'Sesini çıkarma... Yukarı tırmanıp uzaklaşmasını bekle.'
                : 'Nefesini tutuyorsun. Çıkmak için Yorganı Çek tuşunu bırak.'}
            </p>
          </div>
        </div>
      )}

      {/* SIDE EDGE PAN BUTTONS (Compact, Semi-Transparent) */}
      {!camerasOpen && !isUnderBlanket && bedAngle === 'ayak_ucu' && (
        <button
          type="button"
          onClick={() => onChangeAngle('sag_yan')}
          aria-label="Sağ Yan Açısına Bak"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-[clamp(44px,6vw,58px)] h-[clamp(74px,22dvh,104px)] px-1 flex flex-col items-center justify-center gap-0.5 bg-black/55 hover:bg-black/75 border border-white/20 text-slate-100 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
          <span className="font-display text-[clamp(9px,1.2vw,11px)] tracking-[0.12em] uppercase leading-tight text-center">
            Sağ Yan
          </span>
        </button>
      )}

      {!camerasOpen && !isUnderBlanket && bedAngle === 'sag_yan' && (
        <button
          type="button"
          onClick={() => onChangeAngle('ayak_ucu')}
          aria-label="Ayak Ucu Açısına Bak"
          className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-[clamp(44px,6vw,58px)] h-[clamp(74px,22dvh,104px)] px-1 flex flex-col items-center justify-center gap-0.5 bg-black/55 hover:bg-black/75 border border-white/20 text-slate-100 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
          <span className="font-display text-[clamp(9px,1.2vw,11px)] tracking-[0.12em] uppercase leading-tight text-center">
            Ayak Ucu
          </span>
        </button>
      )}

      {/* BOTTOM EDGE COMPACT SEMI-TRANSPARENT CONTROL STRIP */}
      {!camerasOpen && (
        <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 px-2.5 sm:px-5 pb-2 sm:pb-3">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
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
              className={`pointer-events-auto h-[clamp(36px,9.5dvh,46px)] px-3 sm:px-4 flex items-center justify-center gap-1.5 border font-display text-[clamp(11px,1.6vw,14px)] tracking-[0.11em] uppercase transition-all whitespace-nowrap cursor-pointer select-none ${
                isUnderBlanket
                  ? 'bg-sky-900/85 border-sky-300 text-white scale-[0.98]'
                  : 'bg-black/55 border-white/25 text-slate-100 hover:bg-black/75 hover:border-sky-400/70'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span>{isUnderBlanket ? 'Basılı Tutuluyor' : 'Yorganı Çek'}</span>
            </button>

            {/* CENTER: KAMERALAR Toggle */}
            <button
              type="button"
              data-testid="btn-cameras"
              disabled={camerasDisabled}
              onClick={onOpenCameras}
              aria-label={battery <= 0 ? 'Kameralar Şarj Bitti' : 'Kameraları Aç'}
              className={`pointer-events-auto flex-1 max-w-[210px] h-[clamp(36px,9.5dvh,46px)] px-3 flex items-center justify-center gap-1.5 border font-display text-[clamp(11px,1.6vw,14px)] tracking-[0.13em] uppercase transition-all whitespace-nowrap ${
                camerasDisabled
                  ? 'bg-black/45 border-white/10 text-slate-500 cursor-not-allowed'
                  : 'bg-black/55 border-white/30 text-slate-100 hover:bg-black/75 active:scale-[0.98] cursor-pointer'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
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
              className={`pointer-events-auto relative overflow-hidden min-w-[clamp(86px,13vw,122px)] h-[clamp(36px,9.5dvh,46px)] px-3 sm:px-4 flex items-center justify-center gap-1.5 border font-display text-[clamp(11px,1.6vw,14px)] tracking-[0.13em] uppercase transition-all whitespace-nowrap ${
                flashReady && !isUnderBlanket
                  ? 'bg-amber-500/80 hover:bg-amber-400/90 border-amber-200/90 text-slate-950 font-bold active:scale-95 cursor-pointer'
                  : 'bg-black/55 border-white/20 text-slate-400 cursor-not-allowed'
              }`}
            >
              {!flashReady && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 bg-amber-500/30 transition-[width] duration-75"
                  style={{ width: `${(1 - flashCooldownRatio) * 100}%` }}
                />
              )}
              <Zap className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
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
