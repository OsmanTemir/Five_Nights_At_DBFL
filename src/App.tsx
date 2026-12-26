import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { BedViewport } from './components/BedViewport';
import { CameraMonitor } from './components/CameraMonitor';
import {
  DefeatModal,
  JumpscareOverlay,
  PauseModal,
  VictoryModal,
} from './components/EndModals';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import {
  createInitialState,
  selectCamera,
  setBedAngle,
  setBlanketHeld,
  stepGame,
  toggleCameras,
  triggerFlash,
} from './game/engine';
import type { BedAngle, CameraId, Difficulty, GameState, SavedStats } from './game/types';
import { loadSavedStats, recordRunResult } from './utils/storage';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [game, setGame] = useState<GameState>(() =>
    createInitialState('normal', shouldAutostart() ? 'playing' : 'title')
  );
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissPortraitHint, setDismissPortraitHint] = useState(false);
  const [stats, setStats] = useState<SavedStats>(() => loadSavedStats());

  const stateRef = useRef<GameState>(game);
  stateRef.current = game;
  const recordedOutcomeRef = useRef<boolean>(false);

  // Mirror state machine to document.body.dataset.state for consistent status tracking
  useEffect(() => {
    const mapped =
      game.phase === 'title'
        ? 'title'
        : game.phase === 'playing'
          ? 'playing'
          : game.phase === 'paused'
            ? 'paused'
            : 'gameover';
    document.body.dataset.state = mapped;
  }, [game.phase]);

  // Ambient night drone lifecycle
  useEffect(() => {
    if (game.phase === 'playing') {
      soundEngine.startAmbient();
      soundEngine.setBlanketMuffle(game.isUnderBlanket);
    } else {
      soundEngine.stopAmbient();
    }
  }, [game.phase, game.isUnderBlanket]);

  // Persist stats once per finished night (victory or defeat)
  useEffect(() => {
    if (
      (game.phase === 'victory' || game.phase === 'defeat') &&
      !recordedOutcomeRef.current
    ) {
      recordedOutcomeRef.current = true;
      const updated = recordRunResult(
        game.difficulty,
        game.elapsedSeconds,
        game.phase === 'victory'
      );
      setStats(updated);
    } else if (game.phase === 'playing') {
      recordedOutcomeRef.current = false;
    }
  }, [game.phase, game.difficulty, game.elapsedSeconds]);

  // Detect portrait screens (height > width) to prompt landscape rotation
  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortraitMobile(portrait);
      if (!portrait) {
        setDismissPortraitHint(false);
      }
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    soundEngine.unlock();
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectDifficulty = useCallback((difficulty: Difficulty) => {
    setGame((prev) => ({ ...prev, difficulty }));
  }, []);

  const startNight = useCallback((difficulty?: Difficulty) => {
    soundEngine.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const diff = difficulty ?? stateRef.current.difficulty;
    recordedOutcomeRef.current = false;
    document.body.dataset.state = 'playing';
    setGame(createInitialState(diff, 'playing'));
  }, []);

  const handleReturnToTitle = useCallback(() => {
    soundEngine.stopAmbient();
    setGame((prev) => createInitialState(prev.difficulty, 'title'));
  }, []);

  const handlePauseToggle = useCallback(() => {
    setGame((prev) => {
      if (prev.phase === 'playing') {
        return { ...prev, phase: 'paused', isUnderBlanket: false };
      }
      if (prev.phase === 'paused') {
        return { ...prev, phase: 'playing' };
      }
      return prev;
    });
  }, []);

  const handleChangeAngle = useCallback((angle: BedAngle) => {
    soundEngine.unlock();
    setGame((prev) => {
      const res = setBedAngle(prev, angle);
      soundEngine.playEvents(res.events);
      return res.state;
    });
  }, []);

  const handleTriggerFlash = useCallback(() => {
    soundEngine.unlock();
    setGame((prev) => {
      const res = triggerFlash(prev);
      soundEngine.playEvents(res.events);
      return res.state;
    });
  }, []);

  const handleToggleCameras = useCallback((forceOpen?: boolean) => {
    soundEngine.unlock();
    setGame((prev) => {
      const res = toggleCameras(prev, forceOpen);
      soundEngine.playEvents(res.events);
      return res.state;
    });
  }, []);

  const handleSelectCamera = useCallback((camId: CameraId) => {
    soundEngine.unlock();
    setGame((prev) => {
      const res = selectCamera(prev, camId);
      soundEngine.playEvents(res.events);
      return res.state;
    });
  }, []);

  const handleBlanketChange = useCallback((held: boolean) => {
    soundEngine.unlock();
    setGame((prev) => {
      const res = setBlanketHeld(prev, held);
      soundEngine.playEvents(res.events);
      return res.state;
    });
  }, []);

  // Main Clamped Simulation Loop (dt <= 0.05s) with throttled UI commits (~15Hz)
  useEffect(() => {
    if (game.phase !== 'playing' && game.phase !== 'jumpscare') {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let uiAccum = 0;

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const clampedDt = Math.min(Math.max(rawDt, 0), 0.05);

      const prev = stateRef.current;
      const res = stepGame(prev, clampedDt);
      if (res.events.length > 0) {
        soundEngine.playEvents(res.events);
      }
      stateRef.current = res.state;

      uiAccum += clampedDt;
      const discreteChange =
        res.state.phase !== prev.phase ||
        res.state.camerasOpen !== prev.camerasOpen ||
        res.state.isUnderBlanket !== prev.isUnderBlanket ||
        res.state.afsin.location !== prev.afsin.location ||
        (prev.recoilEffect !== null) !== (res.state.recoilEffect !== null) ||
        Math.ceil(res.state.battery) !== Math.ceil(prev.battery);

      if (discreteChange || uiAccum >= 0.065) {
        uiAccum = 0;
        setGame(res.state);
      }

      if (res.state.phase === 'playing' || res.state.phase === 'jumpscare') {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [game.phase]);

  // Unified Keyboard Shortcuts + Focus-Loss Blanket Release
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const current = stateRef.current;

      if (current.phase === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          startNight();
        }
        return;
      }

      if (e.code === 'KeyM') {
        handleToggleMute();
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (current.phase === 'playing' || current.phase === 'paused') {
          e.preventDefault();
          handlePauseToggle();
        }
        return;
      }

      if (current.phase !== 'playing') return;

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          handleChangeAngle('ayak_ucu');
          break;
        case 'ArrowRight':
        case 'KeyD':
          handleChangeAngle('sag_yan');
          break;
        case 'KeyF':
        case 'Space':
          e.preventDefault();
          handleTriggerFlash();
          break;
        case 'KeyC':
        case 'Tab':
          e.preventDefault();
          handleToggleCameras();
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyH':
          handleBlanketChange(true);
          break;
        case 'Digit1':
          handleSelectCamera('CAM1');
          break;
        case 'Digit2':
          handleSelectCamera('CAM2');
          break;
        case 'Digit3':
          handleSelectCamera('CAM3');
          break;
        case 'Digit4':
          handleSelectCamera('CAM4');
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight' ||
        e.code === 'KeyH'
      ) {
        handleBlanketChange(false);
      }
    };

    const releaseHeld = () => {
      if (stateRef.current.isUnderBlanket) {
        handleBlanketChange(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseHeld);
    document.addEventListener('visibilitychange', releaseHeld);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseHeld);
      document.removeEventListener('visibilitychange', releaseHeld);
    };
  }, [
    startNight,
    handleToggleMute,
    handlePauseToggle,
    handleChangeAngle,
    handleTriggerFlash,
    handleToggleCameras,
    handleBlanketChange,
    handleSelectCamera,
  ]);

  const portraitOverlay =
    isPortraitMobile && !dismissPortraitHint ? (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label="Yatay Ekran Uyarısı"
        data-testid="portrait-warning"
        className="fixed inset-0 z-[70] bg-[#04060a]/96 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="w-14 h-14 mb-4 flex items-center justify-center border border-amber-400/50 bg-amber-500/10 text-amber-300">
          <RotateCw className="w-7 h-7" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl tracking-[0.12em] text-white uppercase">
          Lütfen telefonu yatay çevirin
        </h2>
        <p className="mt-2 max-w-xs text-sm text-slate-400 leading-relaxed">
          Five Nights At DBFL yatay (landscape) tam ekran oynanış için tasarlanmıştır.
        </p>
        <button
          type="button"
          onClick={() => setDismissPortraitHint(true)}
          className="mt-5 px-4 py-2 text-xs text-slate-400 hover:text-slate-200 border border-slate-700/70 bg-black/50 cursor-pointer"
        >
          Yine de devam et
        </button>
      </div>
    ) : null;

  if (game.phase === 'title') {
    return (
      <>
        <TitleScreen
          difficulty={game.difficulty}
          stats={stats}
          muted={muted}
          onSelectDifficulty={handleSelectDifficulty}
          onStart={() => startNight()}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
        />
        {portraitOverlay}
      </>
    );
  }

  return (
    <div className="relative w-screen h-dvh overflow-hidden bg-[#04060a]">
      {/* Active Bed Mode Viewport */}
      <BedViewport
        bedAngle={game.bedAngle}
        camerasOpen={game.camerasOpen}
        afsin={game.afsin}
        battery={game.battery}
        flashCooldown={game.flashCooldown}
        flashIntensity={game.flashIntensity}
        flashWarningTimer={game.flashWarningTimer}
        isUnderBlanket={game.isUnderBlanket}
        oxygen={game.oxygen}
        recoilEffect={game.recoilEffect}
        onChangeAngle={handleChangeAngle}
        onTriggerFlash={handleTriggerFlash}
        onOpenCameras={() => handleToggleCameras(true)}
        onBlanketChange={handleBlanketChange}
      />

      {/* Phone Camera Surveillance Monitor Overlay */}
      {game.camerasOpen && game.phase === 'playing' && (
        <CameraMonitor
          activeCamera={game.activeCamera}
          afsin={game.afsin}
          camStaticIntensity={game.camStaticIntensity}
          onSelectCamera={handleSelectCamera}
          onCloseCameras={() => handleToggleCameras(false)}
        />
      )}

      {/* Persistent Top HUD (hidden during jumpscare/end modals) */}
      {(game.phase === 'playing' || game.phase === 'paused') && (
        <TopHud
          elapsedSeconds={game.elapsedSeconds}
          battery={game.battery}
          oxygen={game.oxygen}
          isUnderBlanket={game.isUnderBlanket}
          camerasOpen={game.camerasOpen}
          muted={muted}
          isFullscreen={isFullscreen}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
          onPause={handlePauseToggle}
        />
      )}

      {/* Portrait Orientation Guard */}
      {portraitOverlay}

      {/* Jumpscare Fullscreen Sequence */}
      {game.phase === 'jumpscare' && <JumpscareOverlay />}

      {/* Pause Modal */}
      {game.phase === 'paused' && (
        <PauseModal
          difficulty={game.difficulty}
          elapsedSeconds={game.elapsedSeconds}
          onResume={handlePauseToggle}
          onRestart={() => startNight(game.difficulty)}
          onMainMenu={handleReturnToTitle}
        />
      )}

      {/* Defeat Modal */}
      {game.phase === 'defeat' && (
        <DefeatModal
          difficulty={game.difficulty}
          elapsedSeconds={game.elapsedSeconds}
          repelCount={game.repelCount}
          deathReason={game.deathReason}
          onRetry={() => startNight(game.difficulty)}
          onMainMenu={handleReturnToTitle}
        />
      )}

      {/* Victory 06:00 Modal */}
      {game.phase === 'victory' && (
        <VictoryModal
          difficulty={game.difficulty}
          battery={game.battery}
          repelCount={game.repelCount}
          onPlayAgain={() => startNight(game.difficulty)}
          onMainMenu={handleReturnToTitle}
        />
      )}
    </div>
  );
}
