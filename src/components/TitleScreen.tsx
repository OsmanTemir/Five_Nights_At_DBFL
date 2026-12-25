import { useState } from 'react';
import { HelpCircle, Maximize2, Play, Volume2, VolumeX, X } from 'lucide-react';
import { ASSETS, DIFFICULTY_CONFIGS } from '../game/config';
import { formatNightTime } from '../game/engine';
import type { Difficulty, SavedStats } from '../game/types';
import { SceneImage } from './SceneImage';

interface TitleScreenProps {
  difficulty: Difficulty;
  stats: SavedStats;
  muted: boolean;
  onSelectDifficulty: (d: Difficulty) => void;
  onStart: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

const DIFFICULTY_ORDER: Difficulty[] = ['kolay', 'normal', 'kabus'];

export function TitleScreen({
  difficulty,
  stats,
  muted,
  onSelectDifficulty,
  onStart,
  onToggleMute,
  onToggleFullscreen,
}: TitleScreenProps) {
  const [showGuideModal, setShowGuideModal] = useState(false);
  const currentCfg = DIFFICULTY_CONFIGS[difficulty];
  const bestSeconds = stats.bestSurvivedSeconds[difficulty] ?? 0;

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#05070b] text-slate-100">
      {/* Background: dark /oda_cam.jpg */}
      <div className="absolute inset-0 pointer-events-none">
        <SceneImage
          src={ASSETS.odaCam}
          alt="DBFL yurt odası gece kamera görüntüsü"
          fallback="oda_cam"
          className="w-full h-full object-cover scale-[1.03]"
          photoFilterClass="horror-room-grade"
        />
        {/* Subtly trembling /afsin_on.png looming in the center-right doorway gap */}
        <div className="absolute left-[44%] lg:left-[40%] bottom-[-2%] h-[78%] w-[38%] lg:w-[26%] flex items-end justify-center pointer-events-none">
          <SceneImage
            src={ASSETS.afsinOn}
            alt="Karanlıkta bekleyen Afşin"
            fallback="afsin_on"
            className="max-h-full max-w-full object-contain animate-afsin-title"
            photoFilterClass="afsin-env-shadow"
          />
        </div>
        {/* Measured scrim keeping left controls crisp while preserving central room & Afşin depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#04060a]/90 via-[#05080f]/45 to-[#05080f]/75" />
        <div className="absolute inset-0 crt-scanlines opacity-45" />
        <div className="absolute inset-0 horror-vignette" />
      </div>

      {/* Top utility controls */}
      <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Sesi Aç' : 'Sesi Kapat'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#090d15]/85 border border-slate-700/60 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label="Tam Ekran"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#090d15]/85 border border-slate-700/60 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content Layout: Left Primary Menu + Desktop Compact Guide */}
      <div className="relative z-10 h-full w-full max-w-6xl mx-auto px-5 sm:px-10 py-5 sm:py-8 flex flex-col justify-between">
        <div className="flex-1 flex flex-col lg:flex-row lg:items-center justify-center lg:justify-between gap-6 lg:gap-10 min-h-0">
          {/* Left Column: Bespoke SVG Emblem, Difficulty, Start CTA */}
          <section className="max-w-lg flex flex-col justify-center">
            {/* Bespoke SVG Horror Title Lockup */}
            <div className="mb-4 sm:mb-6">
              <svg
                viewBox="0 0 540 142"
                className="w-full max-w-[490px] h-auto overflow-visible"
                role="img"
                aria-label="FIVE NIGHTS AT DBFL"
              >
                <defs>
                  <filter id="titleShadow" x="-10%" y="-10%" width="120%" height="130%">
                    <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.85" />
                  </filter>
                </defs>
                <line x1="2" y1="8" x2="132" y2="8" stroke="#dc2626" strokeWidth="3.5" />
                <text
                  x="0"
                  y="56"
                  fill="#cbd5e1"
                  fontFamily="Oswald, sans-serif"
                  fontWeight="600"
                  fontSize="40"
                  letterSpacing="6"
                  filter="url(#titleShadow)"
                >
                  FIVE NIGHTS AT
                </text>
                <text
                  x="0"
                  y="128"
                  fill="#f8fafc"
                  fontFamily="Oswald, sans-serif"
                  fontWeight="700"
                  fontSize="78"
                  letterSpacing="8"
                  filter="url(#titleShadow)"
                >
                  DBFL
                </text>
                <rect x="236" y="76" width="8" height="50" fill="#dc2626" />
                <text
                  x="260"
                  y="98"
                  fill="#cbd5e1"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  fontSize="15"
                  letterSpacing="2"
                >
                  00:00 — 06:00
                </text>
                <text
                  x="260"
                  y="122"
                  fill="#94a3b8"
                  fontFamily="IBM Plex Sans, sans-serif"
                  fontWeight="500"
                  fontSize="14"
                >
                  Sol Alt Ranza · Yurt Nöbeti
                </text>
              </svg>
            </div>

            {/* Difficulty Selection */}
            <div className="mb-4 sm:mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                  Zorluk Seçimi
                </span>
                {bestSeconds > 0 && (
                  <span className="font-mono-tech text-xs text-slate-400">
                    En İyi: {formatNightTime(bestSeconds)}
                    {stats.completedDifficulties.includes(difficulty) ? ' · Tamamlandı' : ''}
                  </span>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Zorluk Seçimi"
                className="grid grid-cols-3 gap-2"
              >
                {DIFFICULTY_ORDER.map((diff) => {
                  const cfg = DIFFICULTY_CONFIGS[diff];
                  const active = difficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSelectDifficulty(diff)}
                      className={`min-h-[44px] px-3 py-2 text-sm font-semibold tracking-wide border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-red-700/90 border-red-400 text-white shadow-md'
                          : 'bg-[#0b1019]/85 border-slate-700/70 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-snug">
                {currentCfg.description}
              </p>
            </div>

            {/* Primary CTA + Compact Guide Trigger on small viewports */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="min-h-[52px] px-7 py-3 bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-display text-xl tracking-[0.12em] uppercase flex items-center justify-center gap-2.5 shadow-lg transition-all whitespace-nowrap cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                <span>Geceye Başla</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                className="lg:hidden min-h-[52px] px-4 py-3 bg-[#0b1019]/85 hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                <span>Nasıl Oynanır</span>
              </button>
            </div>
          </section>

          {/* Right/Secondary Card on Desktop Landscape: Concise "Nasıl Oynanır" */}
          <aside
            aria-label="Nasıl Oynanır"
            className="hidden lg:block w-full max-w-sm bg-[#070b12]/88 border border-slate-700/60 p-5 shadow-2xl"
          >
            <h2 className="font-display text-lg tracking-[0.12em] text-slate-100 uppercase mb-3">
              Nasıl Oynanır
            </h2>
            <GuideList />
          </aside>
        </div>

        {/* Clean single-line keyboard/touch hint at bottom safe margin */}
        <footer className="pt-2 flex items-center justify-between text-xs text-slate-400/90 gap-4">
          <span className="truncate">
            A/D Bakış Değiştir · F veya Boşluk Flaş · C Kameralar · Shift Yorganı Çek
          </span>
          <span className="hidden sm:inline font-mono-tech text-slate-500 whitespace-nowrap shrink-0">
            00:00 — 06:00 · Afşin’den Hayatta Kal
          </span>
        </footer>
      </div>

      {/* Mobile / Compact How-To-Play Modal */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nasıl Oynanır"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-[#080c14] border border-slate-700 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-xl tracking-[0.1em] text-slate-100 uppercase">
                Nasıl Oynanır
              </h2>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Kapat"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <GuideList />
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-4 w-full min-h-[44px] bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold cursor-pointer"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function GuideList() {
  return (
    <ul className="space-y-2.5 text-[13px] text-slate-300 leading-relaxed">
      <li>
        <strong className="text-slate-100">Ayak Ucu ve Sağ Yan:</strong> Ekran kenarlarındaki oklarla sarı kapı ve ranza geçidi arasında dön. Afşin göründüğünde <strong className="text-amber-300">FLAŞ</strong> patlatıp geri püskürt.
      </li>
      <li>
        <strong className="text-slate-100">Flaş ve Kameralar:</strong> Flaş şarj harcamaz ancak 2.5 sn dolum süresi vardır. Telefon kameraları açıkken şarj azalır; %0’da kameralar kapanır.
      </li>
      <li>
        <strong className="text-slate-100">CAM 3 Depar:</strong> Afşin koridorda koşmaya başladığında hemen kamerayı kapatıp <strong className="text-slate-100">Ayak Ucu</strong>’na Flaş hazırla.
      </li>
      <li>
        <strong className="text-slate-100">Tavan Mazgalı (CAM 4):</strong> Metal tıkırtı duyduğunda Flaş işe yaramaz. <strong className="text-sky-300">YORGANI ÇEK</strong> tuşuna basılı tut, uzaklaşma sesini bekle ve oksijenini bitirme.
      </li>
    </ul>
  );
}
