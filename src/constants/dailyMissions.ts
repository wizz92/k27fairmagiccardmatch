export type DailyMissionKind = 'score_run' | 'coins_total' | 'runs_count' | 'distance_total' | 'combo_run';

export interface DailySlot {
  kind: DailyMissionKind;
  target: number;
  reward: number;
  claimed: boolean;
}

export interface DailyCounters {
  bestRunScore: number;
  coinsTotal: number;
  runs: number;
  distanceTotal: number;
  bestCombo: number;
}

export function localDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function hashSeed(s: string): number {
  let h = 1779033703;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const POOL: Record<
  DailyMissionKind,
  { targets: number[]; rewardFor: (t: number) => number }
> = {
  score_run: {
    targets: [1200, 2000, 2800, 4000],
    rewardFor: (t) => Math.round(80 + t * 0.04),
  },
  coins_total: {
    targets: [45, 75, 110, 160],
    rewardFor: (t) => Math.round(60 + t * 1.2),
  },
  runs_count: {
    targets: [2, 3, 4],
    rewardFor: (t) => 70 + t * 35,
  },
  distance_total: {
    targets: [1000, 2000, 3500, 5000],
    rewardFor: (t) => Math.round(70 + t * 0.03),
  },
  combo_run: {
    targets: [4, 6, 8, 10],
    rewardFor: (t) => 90 + t * 25,
  },
};

const KIND_ORDER: DailyMissionKind[] = [
  'score_run',
  'coins_total',
  'runs_count',
  'distance_total',
  'combo_run',
];

function shuffleDeterministic<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Deterministic set of 3 daily missions for the given calendar date. */
export function generateDailySlots(dateKey: string): DailySlot[] {
  const rand = mulberry32(hashSeed(`missions:${dateKey}`));
  const kinds = shuffleDeterministic([...KIND_ORDER], rand).slice(0, 3);

  return kinds.map((kind) => {
    const { targets, rewardFor } = POOL[kind];
    const ti = Math.floor(rand() * targets.length);
    const target = targets[ti];
    return {
      kind,
      target,
      reward: rewardFor(target),
      claimed: false,
    };
  });
}

export function emptyDailyCounters(): DailyCounters {
  return {
    bestRunScore: 0,
    coinsTotal: 0,
    runs: 0,
    distanceTotal: 0,
    bestCombo: 0,
  };
}

export function progressForSlot(slot: DailySlot, c: DailyCounters): number {
  switch (slot.kind) {
    case 'score_run':
      return Math.min(slot.target, c.bestRunScore);
    case 'coins_total':
      return Math.min(slot.target, c.coinsTotal);
    case 'runs_count':
      return Math.min(slot.target, c.runs);
    case 'distance_total':
      return Math.min(slot.target, c.distanceTotal);
    case 'combo_run':
      return Math.min(slot.target, c.bestCombo);
    default:
      return 0;
  }
}

export function isSlotComplete(slot: DailySlot, c: DailyCounters): boolean {
  return progressForSlot(slot, c) >= slot.target;
}
