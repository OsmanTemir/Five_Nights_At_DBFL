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

  const sprintScale = 0.34 + afsin.approachProgress * 1.18;
  const creepScale = 0.88 + afsin.approachProgress * 0.24;

  return (
    <div
      data-testid="camera-monitor"
      data-active-camera={activeCamera}
      className="fixed inset-0 z-40 bg-[#04070a] overflow-hidden"
    >
      {/* Active CCTV Background Feed */}
      <div className="relative w-full h-full overflow-hidden">
        <SceneImage
          src={currentCam.backgroundSrc}
          alt={`${currentCam.shortLabel} - ${currentCam.name}`}
          fallback={CAM_FALLBACK[activeCamera]}
          className={`w-full h-full object-cover ${
            activeCamera === 'CAM3' ? 'scale-[1.08]' : 'scale-[1.02]'
          }`}
          photoFilterClass="horror-cam-grade"
        />

        {/* CAM 1: Afşin behind cafeteria tables/pillar */}
        {isCam1Afsin && (
          <div
            data-testid="cam-afsin-cam1"
            className="pointer-events-none absolute left-[24%] sm:left-[30%] bottom-[12%] h-[62%] w-[36%] flex items-end justify-center"
            style={{
              transform: `scale(${creepScale})`,
              transformOrigin: 'bottom center',
              transition: 'transform 320ms ease-out',
            }}
          >
            <SceneImage
              src={ASSETS.afsinYemekhane}
              alt="Yemekhanede Afşin"
              fallback="afsin_yemekhane"
              className="max-h-full max-w-full object-contain animate-afsin-breathe"
              photoFilterClass="afsin-cam-shadow"
            />
          </div>
        )}

        {/* CAM 2: Afşin leaning out from corridor side */}
        {isCam2Afsin && (
          <div
            data-testid="cam-afsin-cam2"
            className="pointer-events-none absolute right-[12%] sm:right-[18%] bottom-[6%] h-[70%] w-[38%] flex items-end justify-end"
            style={{
              transform: `translate3d(${18 - afsin.approachProgress * 18}%, 0, 0) scale(${creepScale})`,
              transformOrigin: 'right bottom',
              transition: 'transform 260ms ease-out',
            }}
          >
            <SceneImage
              src={ASSETS.afsinKoridor}
              alt="Koridor kenarından eğilen Afşin"
              fallback="afsin_koridor"
              className="max-h-full max-w-full object-contain animate-afsin-breathe"
              photoFilterClass="afsin-cam-shadow"
            />
          </div>
        )}

        {/* CAM 3: Foxy-style rapid sprint toward camera */}
        {isCam3Sprint && (
          <div
            data-testid="cam-afsin-sprint"
            className="pointer-events-none absolute inset-0 flex items-end justify-center pb-[6%]"
          >
            <div
              className="h-[74%] w-[46%] flex items-end justify-center"
              style={{
                transform: `scale(${sprintScale}) translateY(${afsin.approachProgress * 14}%)`,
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

        {/* CAM 4: Overhead Vent Warning & In-Room Presence */}
        {(isCam4VentWarn || isCam4VentInside) && (
          <>
            <div
              data-testid="cam4-vent-alert"
              className="pointer-events-none absolute top-[14%] left-1/2 -translate-x-1/2 z-20 border-2 border-red-500/90 bg-red-950/88 px-4 py-2 text-center shadow-2xl"
            >
              <div className="flex items-center justify-center gap-2 text-red-200 font-display text-sm sm:text-base tracking-[0.14em] uppercase">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" aria-hidden="true" />
                <span>
                  {isCam4VentInside
                    ? 'Odaya İndi · Hemen Yorganı Çek!'
                    : 'Tavan Mazgalında Hareket · Yorgana Hazırlan!'}
                </span>
              </div>
            </div>

            {isCam4VentInside && (
              <div className="pointer-events-none absolute inset-x-0 bottom-[6%] h-[68%] flex items-end justify-center">
                <SceneImage
                  src={ASSETS.afsinOn}
                  alt="Odaya giren Afşin"
                  fallback="afsin_on"
                  className="max-h-full max-w-[38%] object-contain animate-afsin-breathe"
                  photoFilterClass="afsin-cam-shadow"
                />
              </div>
            )}
          </>
        )}

        {/* CAM 3 Urgent Sprint Alert */}
        {isCam3Sprint && (
          <div className="pointer-events-none absolute top-[16%] left-1/2 -translate-x-1/2 z-20 border-2 border-red-500 bg-red-950/90 px-4 py-2 shadow-2xl">
            <p className="font-display text-sm sm:text-base tracking-[0.16em] text-red-100 uppercase">
              Koridor Deparı · Kamerayı Kapatıp Ayak Ucu’na Flaş Hazırla!
            </p>
          </div>
        )}

        {/* CRT Scanlines, Vignette & Camera Switch Static Burst */}
        <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-65" />
        <div className="pointer-events-none absolute inset-0 horror-vignette" />
        <div
          className="pointer-events-none absolute inset-0 animate-static-jitter"
          style={{
            opacity: 0.06 + camStaticIntensity * 0.55,
            backgroundImage:
              'repeating-radial-gradient(circle at 20% 35%, rgba(255,255,255,0.22) 0, rgba(0,0,0,0.25) 2px, transparent 4px)',
            backgroundSize: '18px 18px',
          }}
        />

        {/* Surveillance Frame Corners */}
        <div className="pointer-events-none absolute inset-2.5 sm:inset-5 border border-slate-500/35" />

        {/* Active Camera Metadata */}
        <div className="pointer-events-none absolute top-16 sm:top-20 left-5 sm:left-8 z-20 flex flex-col gap-0.5">
          <div className="flex items-center gap-2 text-xs font-mono-tech tracking-[0.2em] text-red-400 uppercase">
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CANLI · {currentCam.shortLabel}</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl tracking-[0.08em] text-slate-100 uppercase leading-tight">
            {currentCam.name}
          </h2>
          <span className="text-xs text-slate-400">{currentCam.subtitle}</span>
        </div>

        {/* CLICKABLE 4-CAMERA DORMITORY MINI-MAP (Bottom Right, cleanly spaced above Close CTA) */}
        <aside
          aria-label="Yurt Kamera Haritası"
          className="absolute right-3 sm:right-6 bottom-16 sm:bottom-20 z-30 w-[236px] sm:w-[292px] bg-[#060b11]/92 border border-slate-600/75 p-2.5 sm:p-3 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono-tech text-[10px] tracking-[0.18em] text-slate-300 uppercase">
              DBFL Kat Planı
            </span>
            <span className="font-mono-tech text-[10px] text-slate-400">
              4 Kamera
            </span>
          </div>

          <div className="relative w-full h-[118px] sm:h-[144px] bg-[#04070c] border border-slate-800/90">
            <svg
              viewBox="0 0 260 130"
              className="w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Yemekhane room */}
              <rect x="8" y="62" width="80" height="58" fill="#08101a" stroke="#334155" strokeWidth="1.5" />
              {/* Stair connector */}
              <path d="M88 88 L112 88 L112 52 L170 52" fill="none" stroke="#475569" strokeWidth="1.5" />
              {/* Long corridor */}
              <rect x="92" y="10" width="158" height="44" fill="#08101a" stroke="#334155" strokeWidth="1.5" />
              {/* Dorm Room (Oda & Mazgal) */}
              <rect x="150" y="64" width="100" height="56" fill="#0a1320" stroke="#475569" strokeWidth="1.5" />
              {/* Yellow door marker */}
              <line x1="196" y1="54" x2="196" y2="64" stroke="#eab308" strokeWidth="3" />
              {/* Clean non-overlapping room captions at top/left edges */}
              <text x="14" y="75" fill="#64748b" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                YEMEKHANE
              </text>
              <text x="156" y="76" fill="#94a3b8" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                ODA · SEN
              </text>
            </svg>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM1')}
              aria-label="CAM 1 Yemekhane"
              aria-pressed={activeCamera === 'CAM1'}
              className={`absolute left-2 bottom-2 min-w-[66px] min-h-[36px] sm:min-h-[40px] px-2 text-center border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer ${
                activeCamera === 'CAM1'
                  ? 'bg-emerald-900/95 border-emerald-400 text-emerald-100'
                  : 'bg-[#0b131d]/92 border-slate-600 text-slate-300 hover:border-slate-400'
              }`}
            >
              CAM 1
            </button>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM2')}
              aria-label="CAM 2 Koridor Başı"
              aria-pressed={activeCamera === 'CAM2'}
              className={`absolute left-[38%] top-2 min-w-[66px] min-h-[36px] sm:min-h-[40px] px-2 text-center border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer ${
                activeCamera === 'CAM2'
                  ? 'bg-emerald-900/95 border-emerald-400 text-emerald-100'
                  : 'bg-[#0b131d]/92 border-slate-600 text-slate-300 hover:border-slate-400'
              }`}
            >
              CAM 2
            </button>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM3')}
              aria-label="CAM 3 Koridor Depar Hattı"
              aria-pressed={activeCamera === 'CAM3'}
              className={`absolute right-2 top-2 min-w-[66px] min-h-[36px] sm:min-h-[40px] px-2 text-center border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer ${
                activeCamera === 'CAM3'
                  ? 'bg-emerald-900/95 border-emerald-400 text-emerald-100'
                  : afsin.location === 'CORRIDOR_SPRINT'
                    ? 'bg-red-950/95 border-red-400 text-red-100'
                    : 'bg-[#0b131d]/92 border-slate-600 text-slate-300 hover:border-slate-400'
              }`}
            >
              CAM 3
            </button>

            <button
              type="button"
              onClick={() => onSelectCamera('CAM4')}
              aria-label="CAM 4 Oda ve Tavan Mazgalı"
              aria-pressed={activeCamera === 'CAM4'}
              className={`absolute right-2 bottom-2 min-w-[66px] min-h-[36px] sm:min-h-[40px] px-2 text-center border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer ${
                activeCamera === 'CAM4'
                  ? 'bg-emerald-900/95 border-emerald-400 text-emerald-100'
                  : afsin.location === 'VENT_WARNING' || afsin.location === 'VENT_INSIDE'
                    ? 'bg-red-950/95 border-red-400 text-red-100'
                    : 'bg-[#0b131d]/92 border-slate-600 text-slate-300 hover:border-slate-400'
              }`}
            >
              CAM 4
            </button>
          </div>
        </aside>

        {/* Bottom Center: Close Cameras Button */}
        <div className="fixed bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-45">
          <button
            type="button"
            data-testid="btn-close-cameras"
            onClick={onCloseCameras}
            aria-label="Kameraları Kapat"
            className="min-w-[200px] sm:min-w-[260px] min-h-[48px] sm:min-h-[52px] px-5 bg-[#0b131d]/95 hover:bg-slate-800 border border-slate-400/80 text-slate-100 font-display text-sm sm:text-base tracking-[0.16em] uppercase flex items-center justify-center gap-2 shadow-2xl active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" aria-hidden="true" />
            <span>Kameraları Kapat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
