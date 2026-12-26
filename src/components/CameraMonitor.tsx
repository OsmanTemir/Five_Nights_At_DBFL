import { AlertTriangle, ChevronDown, Radio } from 'lucide-react';
import { ASSETS, CAMERAS } from '../game/config';
import type { AfsinState, CameraId } from '../game/types';
import { SceneImage, type FallbackKind } from './SceneImage';

interface CameraMonitorProps {
  activeCamera: CameraId;
  afsin: AfsinState;
  camStaticIntensity: number;
  onSelectCamera: (cam: CameraId) => void;
  onCloseCameras: () => void;
}

const CAM_FALLBACK: Record<CameraId, FallbackKind> = {
  CAM1: 'yemekhane',
  CAM2: 'koridor',
  CAM3: 'koridor',
  CAM4: 'oda_cam',
};

export function CameraMonitor({
  activeCamera,
  afsin,
  camStaticIntensity,
  onSelectCamera,
  onCloseCameras,
}: CameraMonitorProps) {
  const currentCam = CAMERAS.find((c) => c.id === activeCamera) ?? CAMERAS[0];

  const isCam1Afsin = activeCamera === 'CAM1' && afsin.location === 'CAFETERIA';
  const isCam2Afsin = activeCamera === 'CAM2' && afsin.location === 'CORRIDOR_TOP';
  const isCam3Sprint =
    activeCamera === 'CAM3' && afsin.location === 'CORRIDOR_SPRINT';
  const isCam4VentWarn =
    activeCamera === 'CAM4' && afsin.location === 'VENT_WARNING';
  const isCam4VentInside =
    activeCamera === 'CAM4' && afsin.location === 'VENT_INSIDE';

  const sprintScale = 0.34 + afsin.approachProgress * 1.15;
  const cam1RiseY = 18 - afsin.approachProgress * 16;
  const cam1Scale = 0.92 + afsin.approachProgress * 0.12;
  const cam2SlideX = -62 + afsin.approachProgress * 54; // peeks head rightward from left corridor wall

  return (
    <div
      data-testid="camera-monitor"
      data-active-camera={activeCamera}
      className="fixed inset-0 z-40 w-screen h-dvh bg-[#04070a] overflow-hidden"
    >
      {/* Active CCTV Background Feed (>= 80% completely open and clear) */}
      <div className="relative w-full h-full overflow-hidden">
        <SceneImage
          src={currentCam.backgroundSrc}
          alt={`${currentCam.shortLabel} - ${currentCam.name}`}
          fallback={CAM_FALLBACK[activeCamera]}
          className={`w-full h-full object-cover ${
            activeCamera === 'CAM3' ? 'scale-[1.06]' : 'scale-[1.01]'
          }`}
          photoFilterClass="horror-cam-grade"
        />

        {/* CAM 1 YEMEKHANE: masked behind tables/column (left: 42%, bottom: 12%, height: 40%) */}
        {isCam1Afsin && (
          <div
            data-testid="cam-afsin-cam1"
            className="pointer-events-none absolute overflow-hidden flex items-end justify-center"
            style={{
              left: '42%',
              bottom: '12%',
              height: '40%',
              width: '22%',
            }}
          >
            <div
              className="w-full h-full flex items-end justify-center"
              style={{
                transform: `translate3d(0, ${cam1RiseY}%, 0) scale(${cam1Scale})`,
                transformOrigin: 'bottom center',
                transition: 'transform 280ms ease-out',
              }}
            >
              <SceneImage
                src={ASSETS.afsinYemekhane}
                alt="Yemekhanede masaların arkasındaki Afşin"
                fallback="afsin_yemekhane"
                className="max-h-full max-w-full object-contain object-bottom animate-afsin-breathe"
                photoFilterClass="afsin-cam-shadow"
              />
            </div>
          </div>
        )}

        {/* CAM 2 KORİDOR: masked at left corridor wall corner (left: 26%, bottom: 18%, height: 45%) */}
        {isCam2Afsin && (
          <div
            data-testid="cam-afsin-cam2"
            className="pointer-events-none absolute overflow-hidden flex items-end justify-start"
            style={{
              left: '26%',
              bottom: '18%',
              height: '45%',
              width: '24%',
            }}
          >
            <div
              className="w-full h-full flex items-end justify-start"
              style={{
                transform: `translate3d(${cam2SlideX}%, 0, 0) rotate(${3 + afsin.approachProgress * 5}deg)`,
                transformOrigin: 'left bottom',
                transition: 'transform 240ms ease-out',
              }}
            >
              <SceneImage
                src={ASSETS.afsinKoridor}
                alt="Koridor sol kenarından kafasını uzatan Afşin"
                fallback="afsin_koridor"
                className="max-h-full max-w-full object-contain object-left-bottom animate-afsin-breathe"
                photoFilterClass="afsin-cam-shadow"
              />
            </div>
          </div>
        )}

        {/* CAM 3: Foxy-style rapid sprint down corridor toward camera */}
        {isCam3Sprint && (
          <div
            data-testid="cam-afsin-sprint"
            className="pointer-events-none absolute inset-0 overflow-hidden flex items-end justify-center pb-[8%]"
          >
            <div
              className="h-[68%] w-[42%] flex items-end justify-center"
              style={{
                transform: `scale(${sprintScale}) translateY(${afsin.approachProgress * 12}%)`,
                transformOrigin: 'center bottom',
                transition: 'transform 90ms linear',
              }}
            >
              <SceneImage
                src={ASSETS.afsinOn}
                alt="Koridorda koşan Afşin"
                fallback="afsin_on"
                className="max-h-full max-w-full object-contain animate-afsin-sprint"
                photoFilterClass="afsin-cam-shadow"
              />
            </div>
          </div>
        )}

        {/* CAM 4: Overhead Vent Warning & Masked Ceiling Drop */}
        {(isCam4VentWarn || isCam4VentInside) && (
          <>
            <div
              data-testid="cam4-vent-alert"
              className="pointer-events-none absolute top-[12dvh] left-1/2 -translate-x-1/2 z-20 border border-red-500/90 bg-red-950/85 px-3 py-1.5 text-center shadow-xl"
            >
              <div className="flex items-center justify-center gap-1.5 text-red-100 font-display text-[clamp(11px,1.5vw,14px)] tracking-[0.12em] uppercase whitespace-nowrap">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span>
                  {isCam4VentInside
                    ? 'Odaya İndi · Hemen Yorganı Çek!'
                    : 'Tavan Mazgalında Hareket · Yorgana Hazırlan!'}
                </span>
              </div>
            </div>

            {isCam4VentInside && (
              <div
                className="pointer-events-none absolute overflow-hidden flex items-start justify-center"
                style={{
                  left: '38%',
                  top: '10%',
                  width: '24%',
                  height: '46%',
                }}
              >
                <SceneImage
                  src={ASSETS.afsinOn}
                  alt="Mazgaldan odaya inen Afşin"
                  fallback="afsin_on"
                  className="max-h-full max-w-full object-contain animate-afsin-breathe"
                  photoFilterClass="afsin-cam-shadow"
                />
              </div>
            )}
          </>
        )}

        {/* CAM 3 Urgent Sprint Alert */}
        {isCam3Sprint && (
          <div className="pointer-events-none absolute top-[12dvh] left-1/2 -translate-x-1/2 z-20 border border-red-500 bg-red-950/90 px-3 py-1.5 shadow-xl">
            <p className="font-display text-[clamp(11px,1.5vw,14px)] tracking-[0.14em] text-red-100 uppercase whitespace-nowrap">
              Koridor Deparı · Ayak Ucu’na Flaş Hazırla!
            </p>
          </div>
        )}

        {/* CRT Scanlines, Vignette & Camera Switch Static Burst */}
        <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-60" />
        <div className="pointer-events-none absolute inset-0 horror-vignette" />
        <div
          className="pointer-events-none absolute inset-0 animate-static-jitter"
          style={{
            opacity: 0.06 + camStaticIntensity * 0.52,
            backgroundImage:
              'repeating-radial-gradient(circle at 20% 35%, rgba(255,255,255,0.22) 0, rgba(0,0,0,0.25) 2px, transparent 4px)',
            backgroundSize: '18px 18px',
          }}
        />

        {/* Subtle Surveillance Frame */}
        <div className="pointer-events-none absolute inset-2 border border-white/15" />

        {/* Compact Top-Left Camera Readout right under slim TopHud */}
        <div className="pointer-events-none absolute top-[clamp(36px,9.5dvh,52px)] left-3 sm:left-4 z-20 flex flex-col leading-tight">
          <div className="flex items-center gap-1.5 text-[clamp(9px,1.2vw,11px)] font-mono-tech tracking-[0.16em] text-red-400 uppercase">
            <Radio className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>CANLI · {currentCam.shortLabel}</span>
          </div>
          <h2 className="font-display text-[clamp(14px,2vw,20px)] tracking-[0.08em] text-slate-100 uppercase">
            {currentCam.name}
          </h2>
        </div>

        {/* COMPACT BOTTOM-RIGHT MINI-MAP PANEL (<= 26% width, rgba(0,0,0,0.65)) */}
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
              {currentCam.shortLabel}
            </span>
          </div>

          {/* Mini Floor Diagram */}
          <div className="relative w-full h-[clamp(56px,15dvh,86px)] bg-black/45 border border-white/10 mb-1.5">
            <svg
              viewBox="0 0 240 100"
              className="w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Yemekhane */}
              <rect
                x="8"
                y="46"
                width="64"
                height="46"
                fill={activeCamera === 'CAM1' ? 'rgba(16,185,129,0.22)' : 'rgba(15,23,42,0.45)'}
                stroke={activeCamera === 'CAM1' ? '#34d399' : '#475569'}
                strokeWidth="1.5"
              />
              {/* Connector */}
              <path d="M72 68 L94 68 L94 34 L144 34" fill="none" stroke="#64748b" strokeWidth="1.5" />
              {/* Koridor */}
              <rect
                x="86"
                y="8"
                width="144"
                height="30"
                fill={
                  activeCamera === 'CAM2' || activeCamera === 'CAM3'
                    ? 'rgba(16,185,129,0.22)'
                    : 'rgba(15,23,42,0.45)'
                }
                stroke={
                  activeCamera === 'CAM2' || activeCamera === 'CAM3'
                    ? '#34d399'
                    : '#475569'
                }
                strokeWidth="1.5"
              />
              {/* Oda & Mazgal */}
              <rect
                x="144"
                y="48"
                width="86"
                height="44"
                fill={activeCamera === 'CAM4' ? 'rgba(16,185,129,0.22)' : 'rgba(15,23,42,0.45)'}
                stroke={activeCamera === 'CAM4' ? '#34d399' : '#64748b'}
                strokeWidth="1.5"
              />
              {/* Yellow door */}
              <line x1="184" y1="38" x2="184" y2="48" stroke="#eab308" strokeWidth="3" />
              <text x="14" y="72" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
                C1
              </text>
              <text x="102" y="26" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
                C2
              </text>
              <text x="194" y="26" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
                C3
              </text>
              <text x="164" y="74" fill="#cbd5e1" fontSize="9" fontFamily="JetBrains Mono, monospace">
                C4 · SEN
              </text>
            </svg>
          </div>

          {/* 2x2 Compact Camera Switch Grid inside Bottom-Right Panel */}
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onSelectCamera('CAM1')}
              aria-label="CAM 1 Yemekhane"
              aria-pressed={activeCamera === 'CAM1'}
              className={`h-[clamp(26px,6.8dvh,34px)] px-1.5 border font-mono-tech text-[clamp(9px,1.2vw,11px)] font-bold transition-colors whitespace-nowrap cursor-pointer ${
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
              aria-label="CAM 2 Koridor Başı"
              aria-pressed={activeCamera === 'CAM2'}
              className={`h-[clamp(26px,6.8dvh,34px)] px-1.5 border font-mono-tech text-[clamp(9px,1.2vw,11px)] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeCamera === 'CAM2'
                  ? 'bg-emerald-800/85 border-emerald-400 text-emerald-50'
                  : 'bg-black/50 border-white/20 text-slate-200 hover:border-white/45'
              }`}
            >
              CAM 2
            </button>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM3')}
              aria-label="CAM 3 Koridor Depar Hattı"
              aria-pressed={activeCamera === 'CAM3'}
              className={`h-[clamp(26px,6.8dvh,34px)] px-1.5 border font-mono-tech text-[clamp(9px,1.2vw,11px)] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeCamera === 'CAM3'
                  ? 'bg-emerald-800/85 border-emerald-400 text-emerald-50'
                  : afsin.location === 'CORRIDOR_SPRINT'
                    ? 'bg-red-900/90 border-red-400 text-red-100'
                    : 'bg-black/50 border-white/20 text-slate-200 hover:border-white/45'
              }`}
            >
              CAM 3
            </button>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM4')}
              aria-label="CAM 4 Oda ve Tavan Mazgalı"
              aria-pressed={activeCamera === 'CAM4'}
              className={`h-[clamp(26px,6.8dvh,34px)] px-1.5 border font-mono-tech text-[clamp(9px,1.2vw,11px)] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeCamera === 'CAM4'
                  ? 'bg-emerald-800/85 border-emerald-400 text-emerald-50'
                  : afsin.location === 'VENT_WARNING' || afsin.location === 'VENT_INSIDE'
                    ? 'bg-red-900/90 border-red-400 text-red-100'
                    : 'bg-black/50 border-white/20 text-slate-200 hover:border-white/45'
              }`}
            >
              CAM 4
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
