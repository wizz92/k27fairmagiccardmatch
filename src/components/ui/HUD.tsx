import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setPaused, POWERUP_DURATION_SEC, toCoinInt } from '../../store/gameSlice';
import { i18n } from '../../i18n/translations';
import { Pause, Coins } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function HUD() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const score = useAppSelector((s) => Math.floor(s.game.score));
  const coins = useAppSelector((s) => toCoinInt(s.game.coins));
  const combo = useAppSelector((s) => s.game.combo);
  const activePowerup = useAppSelector((s) => s.game.activePowerup);
  const powerupTime = useAppSelector((s) => s.game.powerupTime);

  return (
    <View
      style={[styles.container, { paddingTop: insets.top + 10 }]}
      pointerEvents="box-none"
    >
      <View style={styles.topRow} pointerEvents="box-none">
        <View pointerEvents="none">
          <Text style={styles.scoreText}>{score.toString().padStart(6, '0')}</Text>
          {combo > 0 && (
            <Text style={styles.comboText}>{i18n.t('combo', { val: combo })}</Text>
          )}
        </View>

        <TouchableOpacity 
          onPress={() => dispatch(setPaused(true))}
          style={styles.pauseBtn}
        >
          <Pause color="#FFF" size={28} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow} pointerEvents="box-none">
        <View style={styles.coinBadge} pointerEvents="none">
          <Coins color="#F59E0B" size={16} />
          <Text style={styles.coinText}>{coins}</Text>
        </View>
      </View>

      {activePowerup !== 'NONE' && (
        <View style={styles.powerupContainer} pointerEvents="none">
          <Text style={styles.powerupLabel}>{activePowerup.replace('_', ' ')}</Text>
          <View style={styles.progressBarBg}>
             <View style={[styles.progressBarFill, { width: `${(powerupTime / POWERUP_DURATION_SEC) * 100}%` }]} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    // Above in-game swipe layer (touchLayer uses zIndex 2 + elevation 8 on Android).
    zIndex: 24,
    ...(Platform.OS === 'android' ? { elevation: 20 } : {}),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  scoreText: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 28,
    color: '#FFF',
    textShadowColor: 'rgba(0, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  comboText: {
    fontFamily: 'Exo2_700Bold',
    fontSize: 18,
    color: '#10B981',
  },
  pauseBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 10,
    borderRadius: 12,
  },
  statsRow: {
    marginTop: 10,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  coinText: {
    color: '#FFF',
    fontFamily: 'Orbitron_700Bold',
    fontSize: 16,
  },
  powerupContainer: {
    marginTop: 20,
    alignSelf: 'center',
    width: 200,
  },
  powerupLabel: {
    color: '#FFF',
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Orbitron_700Bold',
    marginBottom: 4,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
  }
});
