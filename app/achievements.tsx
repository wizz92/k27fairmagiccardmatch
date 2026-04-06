import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { i18n } from '../src/i18n/translations';
import { X, CheckCircle2, Lock } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSelector } from '../src/store/hooks';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
  type AchievementCheckState,
} from '../src/constants/achievements';
import { NEON, neonGlow } from '../src/constants/uiTheme';

export default function AchievementsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const totalCoins = useAppSelector((s) => s.game.totalCoins);
  const totalDistance = useAppSelector((s) => s.game.totalDistance);
  const highScore = useAppSelector((s) => s.game.highScore);
  const runsCompleted = useAppSelector((s) => s.game.runsCompleted);
  const bestComboEver = useAppSelector((s) => s.game.bestComboEver);
  const unlockedSkins = useAppSelector((s) => s.game.unlockedSkins);
  const unlockedThemes = useAppSelector((s) => s.game.unlockedThemes);
  const unlockedAchievements = useAppSelector((s) => s.game.unlockedAchievements);

  const checkState: AchievementCheckState = useMemo(
    () => ({
      totalCoins,
      totalDistance,
      highScore,
      runsCompleted,
      bestComboEver,
      unlockedSkins,
      unlockedThemes,
      unlockedAchievements,
    }),
    [
      totalCoins,
      totalDistance,
      highScore,
      runsCompleted,
      bestComboEver,
      unlockedSkins,
      unlockedThemes,
      unlockedAchievements,
    ]
  );

  const unlockedCount = unlockedAchievements.length;

  return (
    <ImageBackground
      source={require('../assets/bg.png')}
      style={styles.bgRoot}
      resizeMode="cover"
    >
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{i18n.t('trophies')}</Text>
          <Text style={styles.subtitle}>
            {unlockedCount} / {ACHIEVEMENTS.length} {i18n.t('achievements_unlocked_suffix')}
          </Text>
          <Text style={styles.permanentHint}>{i18n.t('achievements_permanent')}</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={12}>
          <X color={NEON.cyan} size={30} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={ACHIEVEMENTS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const { ratio, unlocked } = getAchievementProgress(item, checkState);
          return (
            <View style={[styles.card, unlocked && styles.cardUnlocked]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                {unlocked ? (
                  <CheckCircle2 color={NEON.mint} size={24} strokeWidth={2.2} />
                ) : (
                  <Lock color={NEON.textDim} size={20} strokeWidth={2} />
                )}
              </View>
              <Text style={styles.cardDesc}>{item.description}</Text>
              {!unlocked && (
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${ratio * 100}%` }]} />
                </View>
              )}
              <Text style={styles.rewardText}>{i18n.t('achievement_reward', { coins: item.reward })}</Text>
            </View>
          );
        }}
      />
    </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgRoot: { flex: 1, backgroundColor: '#020617' },
  container: { flex: 1, backgroundColor: 'transparent' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(251, 191, 36, 0.15)',
  },
  headerText: { flex: 1, marginRight: 12 },
  title: {
    color: NEON.text,
    fontSize: 26,
    fontFamily: 'Orbitron_700Bold',
    textShadowColor: NEON.amber,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  subtitle: {
    color: NEON.cyan,
    fontFamily: 'Exo2_400Regular',
    fontSize: 14,
    marginTop: 6,
  },
  permanentHint: {
    color: NEON.textDim,
    fontFamily: 'Exo2_400Regular',
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
  closeBtn: {
    padding: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: NEON.borderGlow,
    backgroundColor: NEON.surface,
    ...neonGlow(NEON.cyan, 10, 0.35),
  },
  list: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 32 },
  card: {
    backgroundColor: NEON.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.22)',
  },
  cardUnlocked: {
    borderColor: NEON.mint,
    backgroundColor: 'rgba(45, 212, 191, 0.07)',
    ...neonGlow(NEON.mint, 12, 0.35),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    color: NEON.text,
    fontFamily: 'Orbitron_700Bold',
    fontSize: 16,
    flex: 1,
    marginRight: 8,
  },
  cardDesc: { color: NEON.textMuted, fontFamily: 'Exo2_400Regular', marginBottom: 12, fontSize: 14, lineHeight: 20 },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderRadius: 4,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(232, 121, 249, 0.2)',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: NEON.fuchsia,
    ...neonGlow(NEON.fuchsia, 8, 0.8),
  },
  rewardText: { color: NEON.amber, fontFamily: 'Orbitron_700Bold', fontSize: 13 },
});
