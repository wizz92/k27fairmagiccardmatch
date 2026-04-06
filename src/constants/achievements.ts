export type AchievementCheckState = {
  totalCoins: number;
  totalDistance: number;
  highScore: number;
  runsCompleted: number;
  bestComboEver: number;
  unlockedSkins: string[];
  unlockedThemes: string[];
  unlockedAchievements: string[];
};

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  reward: number;
  condition: (state: AchievementCheckState, runScore: number, runCoins: number) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_run',
    title: 'First Draw',
    description: 'Walk the first stretch of the ink path — finish one run.',
    reward: 100,
    condition: (s) => s.runsCompleted >= 1,
  },
  {
    id: 'distance_1k',
    title: 'Silk Road Spark',
    description: 'Travel 1,000m along the ribbon of cards.',
    reward: 50,
    condition: (s) => s.totalDistance >= 1000,
  },
  {
    id: 'dist_master',
    title: 'Temple Pilgrim',
    description: 'Cover 10,000m through the eastern realms.',
    reward: 1000,
    condition: (s) => s.totalDistance >= 10000,
  },
  {
    id: 'distance_50k',
    title: 'Celestial Deck',
    description: 'Journey 50,000m — the long road of the sages.',
    reward: 2500,
    condition: (s) => s.totalDistance >= 50000,
  },
  {
    id: 'coin_collector',
    title: 'Copper Talismans',
    description: 'Hold 1,000 spirit coins in your pouch.',
    reward: 500,
    condition: (s) => s.totalCoins >= 1000,
  },
  {
    id: 'coin_5k',
    title: 'Golden Offering',
    description: 'Gather 5,000 coins for the shrine treasury.',
    reward: 800,
    condition: (s) => s.totalCoins >= 5000,
  },
  {
    id: 'speed_demon',
    title: 'Phoenix Surge',
    description: 'Reach 5,000 score in a single run — swift as flame.',
    reward: 2000,
    condition: (_s, runScore) => runScore >= 5000,
  },
  {
    id: 'score_2k',
    title: 'Novice Seer',
    description: 'Score 2,000 in one run; the cards begin to listen.',
    reward: 200,
    condition: (_s, runScore) => runScore >= 2000,
  },
  {
    id: 'score_10k',
    title: 'Master of Marks',
    description: 'A single run of 10,000 — the deck bows to you.',
    reward: 1500,
    condition: (_s, runScore) => runScore >= 10000,
  },
  {
    id: 'runs_10',
    title: 'Tenfold Oath',
    description: 'Complete ten runs; the path knows your name.',
    reward: 300,
    condition: (s) => s.runsCompleted >= 10,
  },
  {
    id: 'combo_5',
    title: 'Linked Charms',
    description: 'Chain a 5× combo — cards that answer in chorus.',
    reward: 100,
    condition: (s) => s.bestComboEver >= 5,
  },
  {
    id: 'combo_15',
    title: 'Mandala Rhythm',
    description: 'Reach 15× combo; motion becomes ritual.',
    reward: 500,
    condition: (s) => s.bestComboEver >= 15,
  },
  {
    id: 'skins_3',
    title: 'Three Face Cards',
    description: 'Unlock three sigils — your cube wears new wards.',
    reward: 250,
    condition: (s) => s.unlockedSkins.length >= 3,
  },
  {
    id: 'themes_2',
    title: 'Twin Realms',
    description: 'Open two realm boards — night market and beyond.',
    reward: 400,
    condition: (s) => s.unlockedThemes.length >= 2,
  },
];

export function computeAchievementRewards(
  prevUnlocked: string[],
  base: AchievementCheckState,
  runScore: number,
  runCoins: number
): { unlockedAchievements: string[]; bonusCoins: number } {
  const unlocked = new Set(prevUnlocked);
  let bonusCoins = 0;
  let totalCoins = base.totalCoins;
  let progressed = true;

  while (progressed) {
    progressed = false;
    for (const ach of ACHIEVEMENTS) {
      if (unlocked.has(ach.id)) continue;
      const state: AchievementCheckState = {
        ...base,
        totalCoins,
        unlockedAchievements: Array.from(unlocked),
      };
      if (ach.condition(state, runScore, runCoins)) {
        unlocked.add(ach.id);
        bonusCoins += ach.reward;
        totalCoins += ach.reward;
        progressed = true;
      }
    }
  }

  return {
    unlockedAchievements: Array.from(unlocked),
    bonusCoins,
  };
}

/** Progress toward unlocking (0–1) for UI; `unlocked` mirrors persisted unlock list. */
export function getAchievementProgress(
  ach: AchievementDef,
  s: AchievementCheckState
): { ratio: number; unlocked: boolean } {
  const unlocked = s.unlockedAchievements.includes(ach.id);
  if (unlocked) return { ratio: 1, unlocked: true };

  let num = 0;
  let den = 1;
  switch (ach.id) {
    case 'first_run':
      num = s.runsCompleted;
      den = 1;
      break;
    case 'distance_1k':
      num = s.totalDistance;
      den = 1000;
      break;
    case 'dist_master':
      num = s.totalDistance;
      den = 10000;
      break;
    case 'distance_50k':
      num = s.totalDistance;
      den = 50000;
      break;
    case 'coin_collector':
      num = s.totalCoins;
      den = 1000;
      break;
    case 'coin_5k':
      num = s.totalCoins;
      den = 5000;
      break;
    case 'speed_demon':
      num = s.highScore;
      den = 5000;
      break;
    case 'score_2k':
      num = s.highScore;
      den = 2000;
      break;
    case 'score_10k':
      num = s.highScore;
      den = 10000;
      break;
    case 'runs_10':
      num = s.runsCompleted;
      den = 10;
      break;
    case 'combo_5':
      num = s.bestComboEver;
      den = 5;
      break;
    case 'combo_15':
      num = s.bestComboEver;
      den = 15;
      break;
    case 'skins_3':
      num = s.unlockedSkins.length;
      den = 3;
      break;
    case 'themes_2':
      num = s.unlockedThemes.length;
      den = 2;
      break;
    default:
      num = 0;
      den = 1;
  }
  return { ratio: den > 0 ? Math.min(1, num / den) : 0, unlocked: false };
}
