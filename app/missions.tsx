import React, { useLayoutEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { i18n } from '../src/i18n/translations';
import { X, CheckCircle2, Circle } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../src/store/hooks';
import { touchDailyMissions, claimDailyMission } from '../src/store/gameSlice';
import {
  progressForSlot,
  isSlotComplete,
  emptyDailyCounters,
  type DailyMissionKind,
  type DailySlot,
} from '../src/constants/dailyMissions';
import { NEON, neonGlow } from '../src/constants/uiTheme';

function missionCopy(kind: DailyMissionKind, target: number) {
  return {
    title: i18n.t(`daily_${kind}_title`),
    description: i18n.t(`daily_${kind}_desc`, { target }),
  };
}

export default function MissionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const dailySlots = useAppSelector((s) => s.game.dailySlots ?? []);
  const dailyCounters = useAppSelector((s) => s.game.dailyCounters ?? emptyDailyCounters());

  useLayoutEffect(() => {
    dispatch(touchDailyMissions());
  }, [dispatch]);

  const data: DailySlot[] = dailySlots.length > 0 ? dailySlots : [];

  return (
    <ImageBackground
      source={require('../assets/bg.png')}
      style={styles.bgRoot}
      resizeMode="cover"
    >
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{i18n.t('missions_daily')}</Text>
          <Text style={styles.hint}>{i18n.t('missions_daily_hint')}</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={12}>
          <X color={NEON.cyan} size={30} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        keyExtractor={(_, index) => `dm-${index}`}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          const { title, description } = missionCopy(item.kind, item.target);
          const prog = progressForSlot(item, dailyCounters);
          const ratio = item.target > 0 ? Math.min(1, prog / item.target) : 0;
          const done = isSlotComplete(item, dailyCounters);
          const claimed = item.claimed;

          return (
            <View style={[styles.missionCard, done && styles.missionDone, claimed && styles.missionClaimed]}>
              <View style={styles.missionHeader}>
                <Text style={styles.missionTitle}>{title}</Text>
                {claimed ? (
                  <CheckCircle2 color={NEON.mint} size={24} strokeWidth={2.2} />
                ) : done ? (
                  <Circle color={NEON.amber} size={22} strokeWidth={2.2} />
                ) : (
                  <Circle color={NEON.textDim} size={22} strokeWidth={2} />
                )}
              </View>
              <Text style={styles.missionDesc}>{description}</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${ratio * 100}%` }]} />
              </View>
              <Text style={styles.rewardText}>{i18n.t('achievement_reward', { coins: item.reward })}</Text>
              {done && !claimed && (
                <TouchableOpacity style={styles.claimBtn} onPress={() => dispatch(claimDailyMission(index))}>
                  <Text style={styles.claimBtnText}>{i18n.t('daily_claim')}</Text>
                </TouchableOpacity>
              )}
              {claimed && <Text style={styles.claimedLabel}>{i18n.t('daily_claimed')}</Text>}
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(232, 121, 249, 0.2)',
  },
  headerText: { flex: 1, marginRight: 12 },
  title: {
    color: NEON.text,
    fontSize: 24,
    fontFamily: 'Orbitron_700Bold',
    textShadowColor: NEON.fuchsia,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  hint: {
    color: NEON.textMuted,
    fontFamily: 'Exo2_400Regular',
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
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
  missionCard: {
    backgroundColor: NEON.surface,
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.15)',
  },
  missionDone: {
    borderColor: NEON.amber,
    ...neonGlow(NEON.amber, 10, 0.25),
  },
  missionClaimed: {
    borderColor: NEON.mint,
    backgroundColor: 'rgba(45, 212, 191, 0.06)',
  },
  missionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  missionTitle: {
    color: NEON.text,
    fontFamily: 'Orbitron_700Bold',
    fontSize: 17,
    flex: 1,
    marginRight: 8,
  },
  missionDesc: { color: NEON.textMuted, fontFamily: 'Exo2_400Regular', marginBottom: 14, lineHeight: 20 },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderRadius: 4,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.2)',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: NEON.cyan,
    ...neonGlow(NEON.cyan, 6, 0.7),
  },
  rewardText: { color: NEON.amber, fontFamily: 'Orbitron_700Bold', fontSize: 14 },
  claimBtn: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(45, 212, 191, 0.15)',
    borderWidth: 1,
    borderColor: NEON.mint,
    ...neonGlow(NEON.mint, 12, 0.45),
  },
  claimBtnText: { color: NEON.text, fontFamily: 'Orbitron_700Bold', fontSize: 15, letterSpacing: 0.5 },
  claimedLabel: {
    marginTop: 14,
    color: NEON.mint,
    fontFamily: 'Orbitron_700Bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
