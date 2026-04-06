import { Platform, type ViewStyle } from 'react-native';

/** Shared neon / arcane UI tokens for modal screens and menus. */
export const NEON = {
  bg: '#060818',
  bgElevated: '#0a0f24',
  surface: 'rgba(30, 27, 75, 0.42)',
  surfaceHover: 'rgba(67, 56, 202, 0.35)',
  cyan: '#22D3EE',
  fuchsia: '#E879F9',
  violet: '#A78BFA',
  mint: '#2DD4BF',
  rose: '#FB7185',
  amber: '#FBBF24',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textDim: '#64748B',
  borderGlow: 'rgba(34, 211, 238, 0.45)',
  borderMagenta: 'rgba(232, 121, 249, 0.5)',
  borderViolet: 'rgba(167, 139, 250, 0.55)',
} as const;

/**
 * Soft outer glow. On Android, `elevation` + colored shadows look like flat gray slabs;
 * borders already carry the neon look, so we skip shadows there.
 */
export const neonGlow = (color: string, radius = 16, opacity = 0.65): ViewStyle =>
  Platform.OS === 'ios'
    ? {
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: opacity,
        shadowRadius: radius,
      }
    : {};
