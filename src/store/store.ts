import { configureStore, combineReducers, type EnhancedStore } from '@reduxjs/toolkit';
import type { UnknownAction } from 'redux';
import {
  persistReducer,
  persistStore,
  createTransform,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import gameReducer, {
  gameInitialState,
  type GameSliceState,
  toCoinInt,
} from './gameSlice';

function normalizePersistedGame(partial: Partial<GameSliceState>): GameSliceState {
  const next = { ...gameInitialState, ...partial };
  next.totalCoins = toCoinInt(next.totalCoins);
  if (next.dailyCounters) {
    next.dailyCounters = {
      ...next.dailyCounters,
      coinsTotal: toCoinInt(next.dailyCounters.coinsTotal),
    };
  }
  if (partial.hasSeenOnboarding === undefined) {
    const established =
      (partial.runsCompleted ?? 0) > 0 ||
      (partial.highScore ?? 0) > 0 ||
      (partial.totalCoins ?? 0) > 0;
    next.hasSeenOnboarding = established ? true : gameInitialState.hasSeenOnboarding;
  }
  return next;
}

const gamePersistTransform = createTransform(
  (inbound: GameSliceState) => ({
    highScore: inbound.highScore,
    totalCoins: inbound.totalCoins,
    totalDistance: inbound.totalDistance,
    unlockedSkins: inbound.unlockedSkins,
    selectedSkin: inbound.selectedSkin,
    unlockedThemes: inbound.unlockedThemes,
    selectedTheme: inbound.selectedTheme,
    musicVolume: inbound.musicVolume,
    language: inbound.language,
    runsCompleted: inbound.runsCompleted,
    bestComboEver: inbound.bestComboEver,
    unlockedAchievements: inbound.unlockedAchievements,
    dailyMissionDate: inbound.dailyMissionDate,
    dailySlots: inbound.dailySlots,
    dailyCounters: inbound.dailyCounters,
    hasSeenOnboarding: inbound.hasSeenOnboarding,
  }),
  (outbound: Partial<GameSliceState>) => normalizePersistedGame(outbound),
  { whitelist: ['game'] }
);

/** Reads legacy Zustand persist (`{ state, version }`) and exposes redux-persist shape. */
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return null;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && 'state' in parsed && !('game' in parsed)) {
        const merged = normalizePersistedGame(
          (parsed as { state: Partial<GameSliceState> }).state ?? {}
        );
        return JSON.stringify({
          game: merged,
          _persist: { version: -1, rehydrated: false },
        });
      }
      return raw;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
};

const persistConfig = {
  key: 'fair_magic_card_match_save',
  storage,
  transforms: [gamePersistTransform],
  whitelist: ['game'],
};

const rootReducer = combineReducers({ game: gameReducer });
const persistedReducer = persistReducer(persistConfig, rootReducer as never);

/** Persist typing widens `game` to optional; at runtime it is always set after init. */
export type RootState = { game: GameSliceState };

export const store = configureStore({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- persistReducer output type is wider than runtime RootState
  reducer: persistedReducer as any,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
}) as EnhancedStore<RootState, UnknownAction>;

export const persistor = persistStore(store);

export type AppDispatch = typeof store.dispatch;
