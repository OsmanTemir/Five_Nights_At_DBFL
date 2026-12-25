import type { Difficulty, SavedStats } from '../game/types';

const STORAGE_KEY = 'fnadbfl_stats_v1';

const DEFAULT_STATS: SavedStats = {
  completedDifficulties: [],
  bestSurvivedSeconds: {
    kolay: 0,
    normal: 0,
    kabus: 0,
  },
  totalVictories: 0,
};

export function loadSavedStats(): SavedStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS, bestSurvivedSeconds: { ...DEFAULT_STATS.bestSurvivedSeconds } };
    const parsed = JSON.parse(raw) as Partial<SavedStats>;
    return {
      completedDifficulties: Array.isArray(parsed.completedDifficulties)
        ? parsed.completedDifficulties
        : [],
      bestSurvivedSeconds: {
        kolay: parsed.bestSurvivedSeconds?.kolay ?? 0,
        normal: parsed.bestSurvivedSeconds?.normal ?? 0,
        kabus: parsed.bestSurvivedSeconds?.kabus ?? 0,
      },
      totalVictories: typeof parsed.totalVictories === 'number' ? parsed.totalVictories : 0,
    };
  } catch {
    return { ...DEFAULT_STATS, bestSurvivedSeconds: { ...DEFAULT_STATS.bestSurvivedSeconds } };
  }
}

export function recordRunResult(
  difficulty: Difficulty,
  survivedSeconds: number,
  won: boolean
): SavedStats {
  const current = loadSavedStats();
  const nextBest = Math.max(
    current.bestSurvivedSeconds[difficulty] ?? 0,
    Math.floor(survivedSeconds)
  );
  const completedSet = new Set<Difficulty>(current.completedDifficulties);
  if (won) completedSet.add(difficulty);

  const updated: SavedStats = {
    completedDifficulties: Array.from(completedSet),
    bestSurvivedSeconds: {
      ...current.bestSurvivedSeconds,
      [difficulty]: nextBest,
    },
    totalVictories: current.totalVictories + (won ? 1 : 0),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }

  return updated;
}
