import { AlertTriangle, ChevronDown, Radio } from 'lucide-react';
import {
  ASSETS,
  CAFETERIA_SPOTS,
  CAMERAS,
  CAM_STATIC_DURATION_SECONDS,
} from '../game/config';
import type { AfsinState, CameraId } from '../game/types';
import { SceneImage, type FallbackKind } from './SceneImage';

interface CameraMonitorProps {
  activeCamera: CameraId;
  afsin: AfsinState;
  camStaticTimer: number;
  onSelectCamera: (cam: CameraId) => void;
  onCloseCameras: () => void;
}

const CAM_FALLBACK: Record<CameraId, FallbackKind> = {
  CAM1: 'yemekhane',
  CAM2: 'koridor',
  CAM3: 'oda_cam',
};

export function CameraMonitor({
  activeCamera,
  afsin,
  camStaticTimer,
  onSelectCamera,
  onCloseCameras,
}: CameraMonitorProps) {
  const currentCam = CAMERAS.find((c) => c.id === activeCamera) ?? CAMERAS[0];
  const cafeSpot =
    CAFETERIA_SPOTS[afsin.cafeteriaSpotIndex] ?? CAFETERIA_SPOTS[0];

  const isCam1Afsin = activeCamera === 'CAM1' && afsin.location === 'CAFETERIA';
  const isCam2Peek = activeCamera === 'CAM2' && afsin.location === 'CORRIDOR_PEEK';
  const isCam2Sprint =
    activeCamera === 'CAM2' && afsin.location === 'CORRIDOR_SPRINT';
  const isCam3VentWarn =
    activeCamera === 'CAM3' && afsin.location === 'VENT_WARNING';
  const isCam3VentHanging =
    activeCamera === 'CAM3' && afsin.location === 'VENT_HANGING';

  const staticRatio = Math.min(1, camStaticTimer / CAM_STATIC_DURATION_SECONDS);
  const isFlickering = staticRatio > 0.02;

  // CAM 2 Phase 1: peeks head leftward from far right corner (translateX 85% -> 0%), then holds
  const cam2PeekSlideX = 85 * (1 - afsin.approachProgress);
  // CAM 2 Phase 2: straight center sprint scaling forward toward lens (no horizontal sway)
  const sprintScale = 0.28 + afsin.approachProgress * 1.12;

  return (
    <div
      data-testid="camera-monitor"
      data-active-camera={activeCamera}
      className="fixed inset-0 z-40 w-screen h-dvh bg-[#04070a] overflow-hidden"
    >
      {/* Active CCTV Background Feed (>= 80% unobstructed) */}
      <div className="relative w-full h-full overflow-hidden">
        <SceneImage
          src={currentCam.backgroundSrc}
          alt={`${currentCam.shortLabel} - ${currentCam.name}`}
          fallback={CAM_FALLBACK[activeCamera]}
          className="w-full h-full object-cover"
          photoFilterClass="horror-cam-grade"
        />

        {/* CAM 1 (YEMEKHANE): 1 of 4 random fixed spots (below HUD/mini-map/close button z-index) */}
        {isCam1Afsin && (
          <div
            data-testid="cam-afsin-cam1"
            data-spot-index={cafeSpot.id}
            className="pointer-events-none absolute z-10 overflow-hidden flex items-end justify-center"
            style={{
              left: cafeSpot.left,
              top: cafeSpot.top,
              bottom: cafeSpot.bottom,
              height: cafeSpot.height,
              transform: 'translateX(-50%)',
            }}
          >
            <SceneImage
              src={ASSETS.afsinYemekhane}
              alt={`Yemekhanede ${cafeSpot.label} noktasında duran Afşin`}
              fallback="afsin_yemekhane"
              className="h-full w-auto max-w-none object-contain object-bottom animate-afsin-breathe"
              photoFilterClass={cafeSpot.filterClass}
            />
          </div>
        )}

        {/* CAM 2 PHASE 1 (SAĞ BOŞLUK KÖŞESİ): locked cleanly left of white wall (right: 46.8%, top: 23%, width: 10%, height: 22%) */}
        {isCam2Peek && (
          <div
            data-testid="cam-afsin-cam2-peek"
            className="pointer-events-none absolute z-10 overflow-hidden"
            style={{
              right: '46.8%',
              top: '23%',
              height: '22%',
              width: '10%',
            }}
          >
            <div
              className="relative w-full h-full"
              style={{
                transform: `translate3d(${cam2PeekSlideX}%, 0, 0)`,
                transition: 'transform 220ms ease-out',
              }}
            >
              <SceneImage
                src={ASSETS.afsinKoridorSag}
                alt="Koridorun ilerisindeki sağ karanlık geçitten kafasını uzatan Afşin"
                fallback="afsin_koridor_sag"
                className="absolute right-[-14%] top-0 h-full w-auto max-w-none animate-afsin-breathe afsin-corridor-peek-mask"
                photoFilterClass="afsin-corridor-dim"
              />
            </div>
          </div>
        )}

        {/* CAM 2 PHASE 2 (DEPAR SALDIRISI): straight forward from center vanishing point (left: 50%, bottom: 18%) */}
        {isCam2Sprint && (
          <>
            <div
              data-testid="cam-afsin-sprint"
              className="pointer-events-none absolute overflow-visible flex items-end justify-center"
              style={{
                left: '50%',
                bottom: '18%',
                height: '58%',
                transform: `translateX(-50%) scale(${sprintScale})`,
                transformOrigin: 'center bottom',
                transition: 'transform 80ms linear',
              }}
            >
              <SceneImage
                src={ASSETS.afsinOn}
                alt="Koridorun ortasından koşan Afşin"
                fallback="afsin_on"
                className="h-full w-auto max-w-none object-contain animate-afsin-sprint"
                photoFilterClass="afsin-cam-shadow"
              />
            </div>

            <div className="pointer-events-none absolute top-[12dvh] left-1/2 -translate-x-1/2 z-20 border border-red-500 bg-red-950/90 px-3 py-1.5 shadow-xl">
              <p className="font-display text-[clamp(11px,1.5vw,14px)] tracking-[0.14em] text-red-100 uppercase whitespace-nowrap">
                Koridor Deparı · Ayak Ucu’na Flaş Hazırla!
              </p>
            </div>
          </>
        )}

        {/* CAM 3 (ODA & TAVAN MAZGALI): top ceiling "MAZGAL HAREKETİ" alert + subtle dark shadow */}
        {(isCam3VentWarn || isCam3VentHanging) && (
          <>
            {/* Subtle dark crawling shadow on ceiling vent zone */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[6%] left-1/2 -translate-x-1/2 w-[34%] h-[22%] rounded-full blur-xl transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(10,14,22,0.58) 55%, transparent 100%)',
                opacity: 0.65 + afsin.approachProgress * 0.3,
              }}
            />

            <div
              data-testid="cam3-vent-alert"
              className="pointer-events-none absolute top-[12dvh] left-1/2 -translate-x-1/2 z-20 border border-red-500/90 bg-red-950/88 px-3 py-1.5 text-center shadow-xl"
            >
              <div className="flex items-center justify-center gap-1.5 text-red-100 font-display text-[clamp(11px,1.5vw,14px)] tracking-[0.14em] uppercase whitespace-nowrap">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span>
                  {isCam3VentHanging
                    ? 'MAZGAL HAREKETİ · Baş Aşağı İndi — Yorganı Çek!'
                    : 'MAZGAL HAREKETİ · Yorgana Hazırlan!'}
                </span>
              </div>
            </div>
          </>
        )}

        {/* CRT Scanlines, Vignette & 0.35s Static Flicker on Room/Camera Change */}
        <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-60" />
        <div className="pointer-events-none absolute inset-0 horror-vignette" />
        <div
          data-testid="cam-static-layer"
          className="pointer-events-none absolute inset-0 animate-static-jitter"
          style={{
            opacity: 0.06 + staticRatio * 0.78,
            backgroundImage: isFlickering
              ? 'repeating-linear-gradient(0deg, rgba(255,255,255,0.28) 0px, rgba(0,0,0,0.65) 2px, rgba(200,220,255,0.2) 4px), repeating-radial-gradient(circle at 20% 35%, rgba(255,255,255,0.35) 0, rgba(0,0,0,0.4) 2px, transparent 4px)'
              : 'repeating-radial-gradient(circle at 20% 35%, rgba(255,255,255,0.2) 0, rgba(0,0,0,0.25) 2px, transparent 4px)',
            backgroundSize: isFlickering ? '100% 6px, 14px 14px' : '18px 18px',
          }}
        />

        {/* Subtle Surveillance Frame */}
        <div className="pointer-events-none absolute inset-2 border border-white/15" />

        {/* Compact Top-Left Camera Readout */}
        <div className="pointer-events-none absolute top-[clamp(36px,9.5dvh,52px)] left-3 sm:left-4 z-20 flex flex-col leading-tight">
          <div className="flex items-center gap-1.5 text-[clamp(9px,1.2vw,11px)] font-mono-tech tracking-[0.16em] text-red-400 uppercase">
            <Radio className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>CANLI · {currentCam.shortLabel}</span>
          </div>
          <h2 className="font-display text-[clamp(14px,2vw,20px)] tracking-[0.08em] text-slate-100 uppercase">
            {currentCam.name}
          </h2>
        </div>

        {/* COMPACT BOTTOM-RIGHT 3-CAMERA MINI-MAP PANEL (<= 26% width, rgba(0,0,0,0.65)) */}
        <aside
          data-testid="camera-minimap"
          aria-label="Yurt Kamera Haritası"
          className="absolute right-2.5 bottom-2.5 z-30 w-[25vw] min-w-[162px] max-w-[260px] bg-[rgba(0,0,0,0.65)] border border-white/20 p-1.5 sm:p-2 shadow-xl"
        >
          <div className="flex items-center justify-between mb-1 px-0.5">
            <span className="font-mono-tech text-[clamp(8px,1vw,10px)] tracking-[0.14em] text-slate-300 uppercase whitespace-nowrap">
              DBFL Harita
            </span>
            <span className="font-mono-tech text-[clamp(8px,0.95vw,9px)] text-slate-400 whitespace-nowrap">
              3 Kamera
            </span>
          </div>

          {/* 3-Room Floor Diagram */}
          <div className="relative w-full h-[clamp(54px,14.5dvh,84px)] bg-black/45 border border-white/10 mb-1.5">
            <svg
              viewBox="0 0 240 100"
              className="w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* CAM 1: Yemekhane */}
              <rect
                x="8"
                y="44"
                width="68"
                height="48"
                fill={activeCamera === 'CAM1' ? 'rgba(16,185,129,0.24)' : 'rgba(15,23,42,0.45)'}
                stroke={activeCamera === 'CAM1' ? '#34d399' : '#475569'}
                strokeWidth="1.5"
              />
              {/* Connector */}
              <path d="M76 66 L96 66 L96 32 L110 32" fill="none" stroke="#64748b" strokeWidth="1.5" />
              {/* CAM 2: Koridor */}
              <rect
                x="88"
                y="8"
                width="142"
                height="30"
                fill={activeCamera === 'CAM2' ? 'rgba(16,185,129,0.24)' : 'rgba(15,23,42,0.45)'}
                stroke={activeCamera === 'CAM2' ? '#34d399' : '#475569'}
                strokeWidth="1.5"
              />
              {/* CAM 3: Oda & Mazgal */}
              <rect
                x="140"
                y="48"
                width="90"
                height="44"
                fill={activeCamera === 'CAM3' ? 'rgba(16,185,129,0.24)' : 'rgba(15,23,42,0.45)'}
                stroke={activeCamera === 'CAM3' ? '#34d399' : '#64748b'}
                strokeWidth="1.5"
              />
              {/* Yellow door */}
              <line x1="184" y1="38" x2="184" y2="48" stroke="#eab308" strokeWidth="3" />
              <text x="15" y="71" fill="#94a3b8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                CAM 1
              </text>
              <text x="142" y="26" fill="#94a3b8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                CAM 2
              </text>
              <text x="150" y="73" fill="#cbd5e1" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                CAM 3 · SEN
              </text>
            </svg>
          </div>

          {/* 3 Compact Camera Switch Buttons */}
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => onSelectCamera('CAM1')}
              aria-label="CAM 1 Yemekhane"
              aria-pressed={activeCamera === 'CAM1'}
              className={`h-[clamp(26px,6.8dvh,34px)] px-1 border font-mono-tech text-[clamp(9px,1.15vw,11px)] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeCamera === 'CAM1'
                  ? 'bg-emerald-800/85 border-emerald-400 text-emerald-50'
                  : 'bg-black/50 border-white/20 text-slate-200 hover:border-white/45'
              }`}
            >
              CAM 1
            </button>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM2')}
              aria-label="CAM 2 Koridor"
              aria-pressed={activeCamera === 'CAM2'}
              className={`h-[clamp(26px,6.8dvh,34px)] px-1 border font-mono-tech text-[clamp(9px,1.15vw,11px)] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeCamera === 'CAM2'
                  ? 'bg-emerald-800/85 border-emerald-400 text-emerald-50'
                  : afsin.location === 'CORRIDOR_SPRINT'
                    ? 'bg-red-900/90 border-red-400 text-red-100'
                    : 'bg-black/50 border-white/20 text-slate-200 hover:border-white/45'
              }`}
            >
              CAM 2
            </button>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM3')}
              aria-label="CAM 3 Oda ve Tavan Mazgalı"
              aria-pressed={activeCamera === 'CAM3'}
              className={`h-[clamp(26px,6.8dvh,34px)] px-1 border font-mono-tech text-[clamp(9px,1.15vw,11px)] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeCamera === 'CAM3'
                  ? 'bg-emerald-800/85 border-emerald-400 text-emerald-50'
                  : afsin.location === 'VENT_WARNING' || afsin.location === 'VENT_HANGING'
                    ? 'bg-red-900/90 border-red-400 text-red-100'
                    : 'bg-black/50 border-white/20 text-slate-200 hover:border-white/45'
              }`}
            >
              CAM 3
            </button>
          </div>
        </aside>

        {/* SLIM BOTTOM-CENTER "KAMERAYI KAPAT" STRIP */}
        <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-45">
          <button
            type="button"
            data-testid="btn-close-cameras"
            onClick={onCloseCameras}
            aria-label="Kamerayı Kapat"
            className="min-w-[clamp(150px,24vw,220px)] h-[clamp(32px,8dvh,40px)] px-4 bg-[rgba(0,0,0,0.65)] hover:bg-black/85 border border-white/30 text-slate-100 font-display text-[clamp(11px,1.5vw,14px)] tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 shadow-xl active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
          >
            <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kamerayı Kapat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
