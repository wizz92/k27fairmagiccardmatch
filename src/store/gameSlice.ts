import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  computeAchievementRewards,
  type AchievementCheckState,
} from '../constants/achievements';
import {
  type DailySlot,
  type DailyCounters,
  localDateKey,
  generateDailySlots,
  emptyDailyCounters,
  isSlotComplete,
} from '../constants/dailyMissions';

export const POWERUP_DURATION_SEC = 15;

export function toCoinInt(n: number): number {
  return Math.max(0, Math.round(n));
}

export type Powerup = 'NONE' | 'SHIELD' | 'MAGNET' | 'SCORE_X2' | 'PHASE_SHIFT';

export interface GameSliceState {
  highScore: number;
  totalCoins: number;
  totalDistance: number;
  unlockedSkins: string[];
  selectedSkin: string;
  unlockedThemes: string[];
  selectedTheme: string;
  musicVolume: number;
  language: string;
  runsCompleted: number;
  bestComboEver: number;
  unlockedAchievements: string[];

  dailyMissionDate: string;
  dailySlots: DailySlot[];
  dailyCounters: DailyCounters;

  score: number;
  coins: number;
  combo: number;
  maxCombo: number;
  speed: number;
  gameStarted: boolean;
  isPaused: boolean;
  gameOver: boolean;
  activePowerup: Powerup;
  powerupTime: number;
  collectedCoins: Record<string, boolean>;

  /** After first launch intro slides; persisted. */
  hasSeenOnboarding: boolean;

  /** Bumps on each startGame; not persisted — resets player mesh/transforms in R3F. */
  runEpoch: number;
}

export const gameInitialState: GameSliceState = {
  highScore: 0,
  totalCoins: 0,
  totalDistance: 0,
  unlockedSkins: ['neon_red'],
  selectedSkin: 'neon_red',
  unlockedThemes: ['cyber_hell'],
  selectedTheme: 'cyber_hell',
  musicVolume: 0.5,
  language: 'en',
  runsCompleted: 0,
  bestComboEver: 0,
  unlockedAchievements: [],
  dailyMissionDate: '',
  dailySlots: [],
  dailyCounters: emptyDailyCounters(),

  score: 0,
  coins: 0,
  combo: 0,
  maxCombo: 0,
  speed: 15,
  gameStarted: false,
  isPaused: false,
  gameOver: false,
  activePowerup: 'NONE',
  powerupTime: 0,
  collectedCoins: {},
  hasSeenOnboarding: false,
  runEpoch: 0,
};

function ensureDailyForToday(state: GameSliceState) {
  const today = localDateKey();
  let dailyMissionDate = state.dailyMissionDate;
  let dailySlots = state.dailySlots ?? [];
  let dailyCounters = state.dailyCounters ?? emptyDailyCounters();
  if (dailyMissionDate !== today || dailySlots.length === 0) {
    dailyMissionDate = today;
    dailySlots = generateDailySlots(today);
    dailyCounters = emptyDailyCounters();
  }
  return { dailyMissionDate, dailySlots, dailyCounters };
}

const gameSlice = createSlice({
  name: 'game',
  initialState: gameInitialState,
  reducers: {
    startGame: (state) => {
      state.gameStarted = true;
      state.gameOver = false;
      state.isPaused = false;
      state.score = 0;
      state.coins = 0;
      state.combo = 0;
      state.maxCombo = 0;
      state.speed = 15;
      state.activePowerup = 'NONE';
      state.powerupTime = 0;
      state.collectedCoins = {};
      state.runEpoch = (state.runEpoch ?? 0) + 1;
    },

    setPaused: (state, action: PayloadAction<boolean>) => {
      state.isPaused = action.payload;
    },

    touchDailyMissions: (state) => {
      const today = localDateKey();
      const slots = state.dailySlots ?? [];
      if (state.dailyMissionDate === today && slots.length > 0) {
        return;
      }
      state.dailyMissionDate = today;
      state.dailySlots = generateDailySlots(today);
      state.dailyCounters = emptyDailyCounters();
    },

    claimDailyMission: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      const { dailyMissionDate, dailySlots, dailyCounters } = ensureDailyForToday(state);
      state.dailyMissionDate = dailyMissionDate;
      state.dailySlots = dailySlots;
      state.dailyCounters = dailyCounters;
      const slot = dailySlots[index];
      if (!slot || slot.claimed) return;
      if (!isSlotComplete(slot, dailyCounters)) return;
      state.dailySlots = dailySlots.map((s, i) => (i === index ? { ...s, claimed: true } : s));
      state.totalCoins = toCoinInt(state.totalCoins + slot.reward);
    },

    setGameOver: (state, action: PayloadAction<boolean>) => {
      const over = action.payload;
      if (!over) {
        state.gameOver = false;
        state.speed = 15;
        return;
      }

      const finalScore = Math.floor(state.score);
      const newHighScore = Math.max(state.highScore, finalScore);
      const runCoins = toCoinInt(state.coins);
      const newTotalCoins = toCoinInt(state.totalCoins + runCoins);
      const newTotalDistance = state.totalDistance + finalScore;
      const newRunsCompleted = state.runsCompleted + 1;
      const newBestComboEver = Math.max(state.bestComboEver, state.maxCombo);

      const ensured = ensureDailyForToday(state);
      state.dailyMissionDate = ensured.dailyMissionDate;
      state.dailySlots = ensured.dailySlots;
      state.dailyCounters = ensured.dailyCounters;
      const dc = state.dailyCounters;
      state.dailyCounters = {
        bestRunScore: Math.max(dc.bestRunScore, finalScore),
        coinsTotal: dc.coinsTotal + runCoins,
        runs: dc.runs + 1,
        distanceTotal: dc.distanceTotal + finalScore,
        bestCombo: Math.max(dc.bestCombo, state.maxCombo),
      };

      const base: AchievementCheckState = {
        totalCoins: newTotalCoins,
        totalDistance: newTotalDistance,
        highScore: newHighScore,
        runsCompleted: newRunsCompleted,
        bestComboEver: newBestComboEver,
        unlockedSkins: state.unlockedSkins,
        unlockedThemes: state.unlockedThemes,
        unlockedAchievements: state.unlockedAchievements,
      };

      const { unlockedAchievements, bonusCoins } = computeAchievementRewards(
        state.unlockedAchievements,
        base,
        finalScore,
        runCoins
      );

      state.gameOver = true;
      state.speed = 0;
      state.highScore = newHighScore;
      state.totalCoins = toCoinInt(newTotalCoins + bonusCoins);
      state.totalDistance = newTotalDistance;
      state.runsCompleted = newRunsCompleted;
      state.bestComboEver = newBestComboEver;
      state.unlockedAchievements = unlockedAchievements;
    },

    addCoins: (state, action: PayloadAction<number>) => {
      state.coins = toCoinInt(toCoinInt(state.coins) + toCoinInt(action.payload));
    },

    incCoins: (state, action: PayloadAction<number | undefined>) => {
      const amount = action.payload ?? 1;
      state.coins = toCoinInt(toCoinInt(state.coins) + toCoinInt(amount));
    },

    collectCoin: (state, action: PayloadAction<string>) => {
      state.collectedCoins = { ...state.collectedCoins, [action.payload]: true };
    },

    incCombo: (state) => {
      const next = state.combo + 1;
      state.combo = next;
      state.maxCombo = Math.max(state.maxCombo, next);
    },

    resetCombo: (state) => {
      state.combo = 0;
    },

    activatePowerup: (state, action: PayloadAction<Exclude<Powerup, 'NONE'>>) => {
      state.activePowerup = action.payload;
      state.powerupTime = POWERUP_DURATION_SEC;
    },

    deactivatePowerup: (state) => {
      state.activePowerup = 'NONE';
      state.powerupTime = 0;
    },

    setPowerupTime: (state, action: PayloadAction<number>) => {
      state.powerupTime = action.payload;
    },

    updatePowerupTime: (state, action: PayloadAction<number>) => {
      const delta = action.payload;
      const next = state.powerupTime - delta;
      if (next <= 0) {
        state.powerupTime = 0;
        state.activePowerup = 'NONE';
      } else {
        state.powerupTime = next;
      }
    },

    increaseSpeed: (state, action: PayloadAction<number | undefined>) => {
      const factor = action.payload ?? 0.5;
      state.speed = Math.min(state.speed + factor, 50);
    },

    buySkin: (state, action: PayloadAction<{ id: string; price: number }>) => {
      const { id, price } = action.payload;
      const bank = toCoinInt(state.totalCoins);
      if (bank < price || state.unlockedSkins.includes(id)) return;
      state.totalCoins = bank - price;
      state.unlockedSkins.push(id);
    },

    equipSkin: (state, action: PayloadAction<string>) => {
      state.selectedSkin = action.payload;
    },

    buyTheme: (state, action: PayloadAction<{ id: string; price: number }>) => {
      const { id, price } = action.payload;
      const bank = toCoinInt(state.totalCoins);
      if (bank < price || state.unlockedThemes.includes(id)) return;
      state.totalCoins = bank - price;
      state.unlockedThemes.push(id);
    },

    equipTheme: (state, action: PayloadAction<string>) => {
      state.selectedTheme = action.payload;
    },

    setMusic: (state, action: PayloadAction<number>) => {
      state.musicVolume = action.payload;
    },

    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },

    clearStatistics: (state) => {
      state.highScore = 0;
      state.totalCoins = 0;
      state.totalDistance = 0;
      state.unlockedSkins = ['neon_red'];
      state.selectedSkin = 'neon_red';
      state.unlockedThemes = ['cyber_hell'];
      state.selectedTheme = 'cyber_hell';
      state.runsCompleted = 0;
      state.bestComboEver = 0;
      state.unlockedAchievements = [];
      state.dailyMissionDate = '';
      state.dailySlots = [];
      state.dailyCounters = emptyDailyCounters();
    },

    appendScore: (state, action: PayloadAction<number>) => {
      state.score += action.payload;
    },

    returnToHome: (state) => {
      state.gameStarted = false;
      state.gameOver = false;
      state.isPaused = false;
      state.speed = 15;
    },

    completeOnboarding: (state) => {
      state.hasSeenOnboarding = true;
    },
  },
});

export const {
  startGame,
  setPaused,
  touchDailyMissions,
  claimDailyMission,
  setGameOver,
  addCoins,
  incCoins,
  collectCoin,
  incCombo,
  resetCombo,
  activatePowerup,
  deactivatePowerup,
  setPowerupTime,
  updatePowerupTime,
  increaseSpeed,
  buySkin,
  equipSkin,
  buyTheme,
  equipTheme,
  setMusic,
  setLanguage,
  clearStatistics,
  appendScore,
  returnToHome,
  completeOnboarding,
} = gameSlice.actions;

export default gameSlice.reducer;
