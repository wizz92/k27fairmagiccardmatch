/** First paid skin price; skin at index n costs n × this (index 0 is free). */
export const BASE_SKIN_TIER_PRICE = 500;

/** First paid world price; theme at index n costs n × this (index 0 is free). */
export const BASE_THEME_TIER_PRICE = 2000;

export const SKINS = [
  { id: 'neon_red', name: 'VERMILION SEAL', color: '#EF4444', multiplier: 1.1 },
  { id: 'default', name: 'JADE SPIRIT MARK', color: '#10B981', multiplier: 1 },
  { id: 'vault_blue', name: 'AZURE INK CARD', color: '#3B82F6', multiplier: 1.2 },
  { id: 'gold_master', name: 'DRAGON GOLD SIGIL', color: '#F59E0B', multiplier: 1.5 },
  { id: 'phantom', name: 'MIST VEIL TALISMAN', color: '#8B5CF6', multiplier: 1.3 },
  { id: 'synth_wave', name: 'LOTUS FLAME CHARM', color: '#EC4899', multiplier: 1.4 },
];

export function getSkinPriceByIndex(index: number): number {
  if (index <= 0) return 0;
  return BASE_SKIN_TIER_PRICE * index;
}

export function getSkinPrice(skinId: string): number {
  const i = SKINS.findIndex((s) => s.id === skinId);
  return getSkinPriceByIndex(i);
}

export const THEMES = [
  {
    id: 'cyber_hell',
    name: 'SCARLET SHRINE RUN',
    colors: {
      fog: '#1a0505',
      ground: '#2d0a0a',
      neon: '#ef4444',
      sky: '#0a0000',
    },
  },
  {
    id: 'neon_city',
    name: 'JADE NIGHT MARKET',
    colors: {
      fog: '#020617',
      ground: '#1e293b',
      neon: '#10B981',
      sky: '#0f172a',
    },
  },
  {
    id: 'deep_ocean',
    name: 'PEARL DEEP CHANNEL',
    colors: {
      fog: '#083344',
      ground: '#164e63',
      neon: '#22d3ee',
      sky: '#082f49',
    },
  },
];

export function getThemePriceByIndex(index: number): number {
  if (index <= 0) return 0;
  return BASE_THEME_TIER_PRICE * index;
}

export function getThemePrice(themeId: string): number {
  const i = THEMES.findIndex((t) => t.id === themeId);
  return getThemePriceByIndex(i);
}

export { ACHIEVEMENTS } from './achievements';

export const POWERUPS = {
  SHIELD: { duration: 10000, color: '#3B82F6', label: 'PAPER WARD' },
  MAGNET: { duration: 8000, color: '#F59E0B', label: 'COIN BINDING' },
  SCORE_X2: { duration: 12000, color: '#8B5CF6', label: 'DOUBLE OMEN' },
  PHASE_SHIFT: { duration: 5000, color: '#FFFFFF', label: 'GHOST STEP' },
};
