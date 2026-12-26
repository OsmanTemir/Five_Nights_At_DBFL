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
    <main className="relative w-screen h-dvh overflow-hidden bg-[#05070b] text-slate-100">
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
        <div className="absolute left-[46%] lg:left-[41%] bottom-[-2%] h-[74%] w-[32%] lg:w-[25%] flex items-end justify-center pointer-events-none">
          <SceneImage
            src={ASSETS.afsinOn}
            alt="Karanlıkta bekleyen Afşin"
            fallback="afsin_on"
            className="max-h-full max-w-full object-contain animate-afsin-title"
            photoFilterClass="afsin-env-shadow"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#04060a]/90 via-[#05080f]/45 to-[#05080f]/75" />
        <div className="absolute inset-0 crt-scanlines opacity-45" />
        <div className="absolute inset-0 horror-vignette" />
      </div>

      {/* Top utility controls */}
      <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Sesi Aç' : 'Sesi Kapat'}
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-black/55 border border-white/15 text-slate-200 hover:bg-white/15 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label="Tam Ekran"
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-black/55 border border-white/15 text-slate-200 hover:bg-white/15 transition-colors cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content Layout: fits 100vw x 100dvh on 16:9 and 20:9 mobile landscape without scroll */}
      <div className="relative z-10 h-full w-full max-w-6xl mx-auto px-4 sm:px-8 py-3 sm:py-6 flex flex-col justify-between">
        <div className="flex-1 flex flex-row items-center justify-between gap-4 lg:gap-10 min-h-0">
          {/* Left Column: Bespoke SVG Emblem, Difficulty, Start CTA */}
          <section className="w-full max-w-[clamp(280px,46vw,490px)] flex flex-col justify-center">
            {/* Bespoke SVG Horror Title Lockup */}
            <div className="mb-2 sm:mb-4">
              <svg
                viewBox="0 0 540 136"
                className="w-full max-w-[clamp(240px,38vw,460px)] h-auto overflow-visible"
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
                  y="54"
                  fill="#cbd5e1"
                  fontFamily="Oswald, sans-serif"
                  fontWeight="600"
                  fontSize="38"
                  letterSpacing="6"
                  filter="url(#titleShadow)"
                >
                  FIVE NIGHTS AT
                </text>
                <text
                  x="0"
                  y="124"
                  fill="#f8fafc"
                  fontFamily="Oswald, sans-serif"
                  fontWeight="700"
                  fontSize="76"
                  letterSpacing="8"
                  filter="url(#titleShadow)"
                >
                  DBFL
                </text>
                <rect x="234" y="74" width="8" height="48" fill="#dc2626" />
                <text
                  x="258"
                  y="95"
                  fill="#cbd5e1"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  fontSize="15"
                  letterSpacing="2"
                >
                  00:00 — 06:00
                </text>
                <text
                  x="258"
                  y="119"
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
            <div className="mb-2.5 sm:mb-4">
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="text-[clamp(10px,1.4vw,12px)] font-medium tracking-wider text-slate-400 uppercase whitespace-nowrap">
                  Zorluk Seçimi
                </span>
                {bestSeconds > 0 && (
                  <span className="font-mono-tech text-[clamp(10px,1.3vw,12px)] text-slate-400 truncate">
                    En İyi: {formatNightTime(bestSeconds)}
                    {stats.completedDifficulties.includes(difficulty) ? ' · Tamamlandı' : ''}
                  </span>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Zorluk Seçimi"
                className="grid grid-cols-3 gap-1.5 sm:gap-2"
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
                      className={`h-[clamp(34px,9dvh,44px)] px-2 sm:px-3 text-[clamp(11px,1.6vw,14px)] font-semibold tracking-wide border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-red-700/90 border-red-400 text-white shadow-md'
                          : 'bg-black/60 border-slate-700/70 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[clamp(11px,1.4vw,13px)] text-slate-400 leading-tight truncate">
                {currentCfg.description}
              </p>
            </div>

            {/* Primary CTA + Compact Guide Trigger on smaller landscape screens */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="h-[clamp(38px,11dvh,50px)] px-5 sm:px-7 bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-display text-[clamp(14px,2.2vw,20px)] tracking-[0.12em] uppercase flex items-center justify-center gap-2 shadow-lg transition-all whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
                <span>Geceye Başla</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                className="lg:hidden h-[clamp(38px,11dvh,50px)] px-3.5 bg-black/60 hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-[clamp(11px,1.6vw,13px)] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Nasıl Oynanır</span>
              </button>
            </div>
          </section>

          {/* Right/Secondary Card on Desktop Landscape: Concise "Nasıl Oynanır" */}
          <aside
            aria-label="Nasıl Oynanır"
            className="hidden lg:block w-full max-w-sm bg-black/65 border border-slate-700/60 p-4 sm:p-5 shadow-2xl"
          >
            <h2 className="font-display text-lg tracking-[0.12em] text-slate-100 uppercase mb-2.5">
              Nasıl Oynanır
            </h2>
            <GuideList />
          </aside>
        </div>

        {/* Clean single-line control hint */}
        <footer className="pt-1 flex items-center justify-between text-[clamp(10px,1.2vw,12px)] text-slate-400/90 gap-3">
          <span className="truncate">
            A/D Bakış Değiştir · F veya Boşluk Flaş · C Kameralar · Shift Yorganı Çek
          </span>
          <span className="hidden sm:inline font-mono-tech text-slate-500 whitespace-nowrap shrink-0">
            00:00 — 06:00 · Afşin’den Hayatta Kal
          </span>
        </footer>
      </div>

      {/* Mobile Landscape How-To-Play Modal */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nasıl Oynanır"
          className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-3"
        >
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-[#080c14] border border-slate-700 p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-lg tracking-[0.1em] text-slate-100 uppercase">
                Nasıl Oynanır
              </h2>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Kapat"
                className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <GuideList />
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-3 w-full h-10 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold cursor-pointer"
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
    <ul className="space-y-2 text-[clamp(11px,1.35vw,13px)] text-slate-300 leading-snug">
      <li>
        <strong className="text-slate-100">Ayak Ucu ve Sağ Yan:</strong> Ekran kenarlarındaki oklarla sarı kapı ve ranza geçidi arasında dön. Afşin göründüğünde <strong className="text-amber-300">FLAŞ</strong> patlatıp geri püskürt.
      </li>
      <li>
        <strong className="text-slate-100">Flaş ve Kameralar:</strong> Flaş şarj harcamaz ancak 2.5 sn dolum süresi vardır. Telefon kameraları açıkken şarj azalır; %0’da kameralar kapanır.
      </li>
      <li>
        <strong className="text-slate-100">CAM 2 Koridor & Depar:</strong> Afşin sağ boşluktan baktıktan sonra depara kalkarsa hemen kamerayı kapatıp <strong className="text-slate-100">Ayak Ucu</strong>’na Flaş hazırla.
      </li>
      <li>
        <strong className="text-slate-100">Tavan Mazgalı (CAM 3):</strong> Metal tıkırtı gelip baş aşağı sarkınca Flaş işe yaramaz. <strong className="text-sky-300">YORGANI ÇEK</strong> tuşuna basılı tut, uzaklaşma sesini bekle.
      </li>
    </ul>
  );
}
