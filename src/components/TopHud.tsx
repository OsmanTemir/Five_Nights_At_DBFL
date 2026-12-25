import { Battery, BatteryLow, BatteryWarning, Maximize2, Minimize2, Pause, Volume2, VolumeX, Wind } from 'lucide-react';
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
      ? 'text-red-500'
      : batteryPct <= 25
        ? 'text-amber-400'
        : 'text-slate-100';

  const oxygenColor =
    oxygenPct <= 30
      ? 'bg-red-500'
      : oxygenPct <= 55
        ? 'bg-amber-400'
        : 'bg-sky-300';

  return (
    <div className="pointer-events-none fixed top-0 left-0 right-0 z-50 px-3 sm:px-5 pt-2.5 sm:pt-3.5">
      <div className="flex items-start justify-between gap-3">
        {/* Left: Clock & Phone Battery */}
        <div className="flex items-center gap-4 sm:gap-6 bg-[#070a10]/85 border border-slate-700/60 px-3.5 py-2 shadow-lg">
          <div className="flex flex-col leading-none">
            <span className="text-[10px] tracking-[0.18em] text-slate-400 uppercase">
              Saat
            </span>
            <span
              data-testid="hud-clock"
              className="font-mono-tech text-xl sm:text-2xl font-bold tracking-wider text-slate-100 mt-0.5"
            >
              {timeText}
            </span>
          </div>

          <div className="h-7 w-px bg-slate-700/70" aria-hidden="true" />

          <div className="flex flex-col leading-none">
            <span className="text-[10px] tracking-[0.18em] text-slate-400 uppercase">
              {camerasOpen ? 'Şarj · Açık' : 'Şarj'}
            </span>
            <div className={`flex items-center gap-1.5 mt-0.5 ${batteryColor}`}>
              {batteryPct <= 0 ? (
                <BatteryWarning className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : batteryPct <= 25 ? (
                <BatteryLow className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Battery className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span
                data-testid="hud-battery"
                className="font-mono-tech text-lg sm:text-xl font-bold"
              >
                %{batteryPct}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Oxygen Meter (visible while under blanket or recovering) */}
        {showOxygen && (
          <div
            data-testid="hud-oxygen"
            className={`flex flex-col gap-1 min-w-[148px] sm:min-w-[210px] bg-[#070a10]/90 border px-3 py-2 shadow-lg ${
              oxygenPct <= 30 ? 'border-red-500/80' : 'border-slate-700/70'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-medium tracking-wide">
              <span className="flex items-center gap-1.5 text-slate-200">
                <Wind className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                <span>Oksijen</span>
              </span>
              <span
                className={`font-mono-tech font-bold ${
                  oxygenPct <= 30 ? 'text-red-400' : 'text-slate-200'
                }`}
              >
                %{oxygenPct}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-[width] duration-75 ${oxygenColor}`}
                style={{ width: `${oxygenPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Right: Utility icon buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Sesi Aç' : 'Sesi Kapat'}
            title={muted ? 'Sesi Aç (M)' : 'Sesi Kapat (M)'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#070a10]/85 border border-slate-700/60 text-slate-200 hover:bg-slate-800/90 active:scale-95 transition-transform cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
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
            className="min-w-[44px] min-h-[44px] hidden sm:flex items-center justify-center bg-[#070a10]/85 border border-slate-700/60 text-slate-200 hover:bg-slate-800/90 active:scale-95 transition-transform cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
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
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#070a10]/85 border border-slate-700/60 text-slate-200 hover:bg-slate-800/90 active:scale-95 transition-transform cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
