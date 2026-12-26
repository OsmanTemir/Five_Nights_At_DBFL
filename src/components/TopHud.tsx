import {
  Battery,
  BatteryLow,
  BatteryWarning,
  Maximize2,
  Minimize2,
  Pause,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { formatNightTime } from '../game/engine';

interface TopHudProps {
  elapsedSeconds: number;
  battery: number;
  oxygen: number;
  isUnderBlanket: boolean;
  camerasOpen: boolean;
  muted: boolean;
  isFullscreen: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onPause: () => void;
}

export function TopHud({
  elapsedSeconds,
  battery,
  oxygen,
  isUnderBlanket,
  camerasOpen,
  muted,
  isFullscreen,
  onToggleMute,
  onToggleFullscreen,
  onPause,
}: TopHudProps) {
  const timeText = formatNightTime(elapsedSeconds);
  const batteryPct = Math.ceil(battery);
  const oxygenPct = Math.round(oxygen);
  const showOxygen = isUnderBlanket || oxygen < 99.5;

  const batteryColor =
    batteryPct <= 0
      ? 'text-red-400'
      : batteryPct <= 25
        ? 'text-amber-300'
        : 'text-slate-100';

  const oxygenColor =
    oxygenPct <= 30
      ? 'bg-red-500'
      : oxygenPct <= 55
        ? 'bg-amber-400'
        : 'bg-sky-300';

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[clamp(32px,8.5dvh,46px)] max-h-[10dvh] px-2.5 sm:px-4 bg-black/55 border-b border-white/10 flex items-center justify-between gap-2">
      {/* Left: Single-row Clock & Phone Battery */}
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0 shrink-0">
        <div className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="text-[clamp(9px,1.5vw,11px)] tracking-[0.14em] text-slate-400 uppercase">
            Saat
          </span>
          <span
            data-testid="hud-clock"
            className="font-mono-tech text-[clamp(13px,2.2vw,18px)] font-bold tracking-wider text-slate-100 leading-none"
          >
            {timeText}
          </span>
        </div>

        <span className="h-3.5 w-px bg-white/20 shrink-0" aria-hidden="true" />

        <div
          className={`flex items-center gap-1 whitespace-nowrap ${batteryColor}`}
        >
          {batteryPct <= 0 ? (
            <BatteryWarning className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : batteryPct <= 25 ? (
            <BatteryLow className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Battery className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span
            data-testid="hud-battery"
            className="font-mono-tech text-[clamp(12px,2vw,16px)] font-bold leading-none"
          >
            %{batteryPct}
          </span>
          {camerasOpen && (
            <span className="hidden sm:inline text-[clamp(9px,1.3vw,10px)] tracking-wider text-red-300/90 uppercase ml-0.5">
              · CAM
            </span>
          )}
        </div>
      </div>

      {/* Center: Compact Inline Single-Row Oxygen Meter (when hiding or recovering) */}
      {showOxygen && (
        <div
          data-testid="hud-oxygen"
          className="flex items-center gap-2 min-w-[110px] w-[clamp(120px,24vw,220px)] shrink"
        >
          <Wind
            className={`w-3.5 h-3.5 shrink-0 ${
              oxygenPct <= 30 ? 'text-red-400' : 'text-sky-300'
            }`}
            aria-hidden="true"
          />
          <div className="h-1.5 flex-1 bg-white/15 overflow-hidden">
            <div
              className={`h-full transition-[width] duration-75 ${oxygenColor}`}
              style={{ width: `${oxygenPct}%` }}
            />
          </div>
          <span
            className={`font-mono-tech text-[clamp(10px,1.6vw,12px)] font-bold leading-none whitespace-nowrap ${
              oxygenPct <= 30 ? 'text-red-400' : 'text-slate-200'
            }`}
          >
            %{oxygenPct}
          </span>
        </div>
      )}

      {/* Right: Compact Single-Row Utility Buttons */}
      <div className="pointer-events-auto flex items-center gap-1 shrink-0">
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'Sesi Aç' : 'Sesi Kapat'}
          title={muted ? 'Sesi Aç (M)' : 'Sesi Kapat (M)'}
          className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 active:scale-95 transition-transform cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleFullscreen();
          }}
          aria-label={isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran'}
          title={isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran'}
          className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 active:scale-95 transition-transform cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onPause();
          }}
          aria-label="Duraklat"
          title="Duraklat (Esc)"
          className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 active:scale-95 transition-transform cursor-pointer"
        >
          <Pause className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
