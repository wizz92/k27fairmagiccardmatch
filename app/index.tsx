import React, { Suspense, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ImageBackground,
  Platform,
  PanResponder,
} from 'react-native';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { useGame } from '../src/context/GameContext';
import { useAppDispatch, useAppSelector } from '../src/store/hooks';
import { startGame, setPaused, returnToHome } from '../src/store/gameSlice';
import { Player } from '../src/components/game/Player';
import { Track } from '../src/components/game/Track';
import { HUD } from '../src/components/ui/HUD';
import { i18n } from '../src/i18n/translations';
import { ShoppingBag, Settings, Trophy, ListChecks } from 'lucide-react-native';
import { useRouter, Redirect } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { THEMES } from '../src/constants/gameData';
import { NEON, neonGlow } from '../src/constants/uiTheme';

/** Lower = shorter swipe; still enough to ignore tiny jitter. */
const SWIPE_MIN = 10;
/** Up/down recognized before lanes if vertical component is at least this fraction of horizontal. */
const VERT_RATIO = 0.55;

function classifySwipe(dx: number, dy: number): 'left' | 'right' | 'jump' | 'roll' | null {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax < SWIPE_MIN && ay < SWIPE_MIN) return null;
  if (dy < 0 && ay >= SWIPE_MIN && ay >= ax * VERT_RATIO) return 'jump';
  if (dy > 0 && ay >= SWIPE_MIN && ay >= ax * VERT_RATIO) return 'roll';
  if (ax >= SWIPE_MIN && ax > ay) return dx > 0 ? 'right' : 'left';
  return null;
}

function ControlOverlay() {
  const { moveLeft, moveRight, jump, roll } = useGame();
  const committedRef = useRef(false);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) > SWIPE_MIN || Math.abs(g.dy) > SWIPE_MIN,
        onMoveShouldSetPanResponderCapture: (_, g) =>
          Math.abs(g.dx) > SWIPE_MIN || Math.abs(g.dy) > SWIPE_MIN,
        onPanResponderGrant: () => {
          committedRef.current = false;
        },
        onPanResponderMove: (_, g) => {
          if (committedRef.current) return;
          const action = classifySwipe(g.dx, g.dy);
          if (!action) return;
          committedRef.current = true;
          if (action === 'left') moveLeft();
          else if (action === 'right') moveRight();
          else if (action === 'jump') jump();
          else roll();
        },
        onPanResponderRelease: (_, g) => {
          if (!committedRef.current) {
            const action = classifySwipe(g.dx, g.dy);
            if (action === 'left') moveLeft();
            else if (action === 'right') moveRight();
            else if (action === 'jump') jump();
            else if (action === 'roll') roll();
          }
          committedRef.current = false;
        },
        onPanResponderTerminate: () => {
          committedRef.current = false;
        },
      }),
    [moveLeft, moveRight, jump, roll]
  );

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.touchLayer]}
      collapsable={false}
      {...panResponder.panHandlers}
    />
  );
}

export default function GameScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { resetContext } = useGame();
  const dispatch = useAppDispatch();
  const gameStarted = useAppSelector((s) => s.game.gameStarted);
  const gameOver = useAppSelector((s) => s.game.gameOver);
  const isPaused = useAppSelector((s) => s.game.isPaused);
  const highScore = useAppSelector((s) => s.game.highScore);
  const selectedTheme = useAppSelector((s) => s.game.selectedTheme);
  const hasSeenOnboarding = useAppSelector((s) => s.game.hasSeenOnboarding);

  const themeColors = THEMES.find(t => t.id === selectedTheme)?.colors || THEMES[0].colors;

  if (!hasSeenOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  const handleStart = () => {
    resetContext();
    dispatch(startGame());
  };

  return (
    <ImageBackground
      source={require('../assets/bg.png')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.canvasContainer}>
        <View style={styles.glBlock} pointerEvents="none" collapsable={false}>
          {isFocused ? (
            <Canvas style={{ flex: 1 }} dpr={[1, 2]}>
              <PerspectiveCamera makeDefault position={[0, 4, 8]} fov={60} />
              <Suspense fallback={null}>
                <ambientLight intensity={1.5} />
                <pointLight position={[10, 10, 10]} intensity={2} />
                <pointLight position={[-10, 5, 0]} intensity={1} color={themeColors.neon} />
                <Track />
                <Player />
                <fog attach="fog" args={[themeColors.fog, 5, 45]} />
              </Suspense>
            </Canvas>
          ) : (
            <View style={styles.glPlaceholder} />
          )}
        </View>
        {isFocused && gameStarted && !isPaused && !gameOver && <ControlOverlay />}
      </View>

      {!gameStarted && !gameOver && (
        <View style={styles.overlay}>
          <View style={styles.titleBlock}>
            <Text style={styles.titleLine1}>{i18n.t('app_title_line1')}</Text>
            <Text style={styles.titleLine2}>{i18n.t('app_title_line2')}</Text>
          </View>
          <Text style={styles.highScore}>{i18n.t('best_score', { score: highScore })}</Text>
          
          <TouchableOpacity style={styles.playBtn} onPress={handleStart}>
            <Text style={styles.playBtnText}>{i18n.t('start')}</Text>
          </TouchableOpacity>

          <View style={styles.menuGrid}>
            <View style={styles.menuRowPair}>
              <TouchableOpacity
                style={[styles.menuNeonBtn, styles.menuNeonCyan]}
                onPress={() => router.push('/shop')}
                activeOpacity={0.85}
              >
                <ShoppingBag color={NEON.cyan} size={26} strokeWidth={2.2} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuNeonBtn, styles.menuNeonFuchsia]}
                onPress={() => router.push('/missions')}
                activeOpacity={0.85}
              >
                <ListChecks color={NEON.fuchsia} size={26} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
            <View style={styles.menuRowPair}>
              <TouchableOpacity
                style={[styles.menuNeonBtn, styles.menuNeonAmber]}
                onPress={() => router.push('/achievements')}
                activeOpacity={0.85}
              >
                <Trophy color={NEON.amber} size={26} strokeWidth={2.2} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuNeonBtn, styles.menuNeonViolet]}
                onPress={() => router.push('/settings')}
                activeOpacity={0.85}
              >
                <Settings color={NEON.violet} size={26} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {gameStarted && !isPaused && !gameOver && <HUD />}

      {(gameOver || isPaused) && (
        <View style={[styles.overlay, styles.blurOverlay]}>
          <Text style={styles.title}>{gameOver ? i18n.t('game_over') : i18n.t('paused')}</Text>
          
          <TouchableOpacity style={styles.playBtn} onPress={gameOver ? handleStart : () => dispatch(setPaused(false))}>
            <Text style={styles.playBtnText}>{gameOver ? i18n.t('run_again') : i18n.t('resume')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playBtn, styles.playBtnOutline]}
            onPress={() => dispatch(returnToHome())}
          >
            <Text style={styles.playBtnTextOutline}>{i18n.t('home')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  canvasContainer: { flex: 1, position: 'relative' },
  glBlock: { flex: 1 },
  glPlaceholder: { flex: 1, backgroundColor: 'transparent' },
  touchLayer: {
    zIndex: 2,
    ...(Platform.OS === 'android'
      ? {
          elevation: 8,
          // Improves hit-testing for full-screen overlays on some Android devices.
          backgroundColor: 'rgba(0,0,0,0.03)',
        }
      : {}),
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(6,8,24,0.55)',
  },
  blurOverlay: {
    backgroundColor: 'rgba(4,6,18,0.88)',
  },
  titleBlock: {
    alignItems: 'center',
    marginBottom: 12,
  },
  titleLine1: {
    fontFamily: 'Orbitron_900Black',
    fontSize: 36,
    color: '#EEF2FF',
    textAlign: 'center',
    letterSpacing: 3,
    textShadowColor: NEON.fuchsia,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleLine2: {
    fontFamily: 'Orbitron_900Black',
    fontSize: 32,
    color: '#CFFAFE',
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 4,
    textShadowColor: NEON.cyan,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  title: {
    fontFamily: 'Orbitron_900Black',
    fontSize: 40,
    color: '#EEF2FF',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: NEON.fuchsia,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 22,
  },
  highScore: {
    fontFamily: 'Exo2_700Bold',
    fontSize: 17,
    color: NEON.cyan,
    marginBottom: 44,
    letterSpacing: 1,
    textShadowColor: NEON.cyan,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  playBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    paddingHorizontal: 44,
    paddingVertical: 18,
    borderRadius: 40,
    minWidth: 240,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: NEON.mint,
    ...neonGlow(NEON.mint, 18, 0.55),
  },
  playBtnOutline: {
    marginTop: 16,
    borderColor: NEON.violet,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    ...neonGlow(NEON.violet, 14, 0.45),
  },
  playBtnText: {
    color: '#F8FAFC',
    fontFamily: 'Orbitron_700Bold',
    fontSize: 19,
    letterSpacing: 1,
  },
  playBtnTextOutline: {
    color: NEON.violet,
    fontFamily: 'Orbitron_700Bold',
    fontSize: 18,
    letterSpacing: 1,
  },
  menuGrid: {
    position: 'absolute',
    bottom: 48,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  menuRowPair: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
    marginBottom: 14,
  },
  menuNeonBtn: {
    width: 80,
    height: 80,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 15, 35, 0.92)',
    borderWidth: 2,
  },
  menuNeonCyan: {
    borderColor: NEON.cyan,
    ...neonGlow(NEON.cyan, 12, 0.6),
  },
  menuNeonFuchsia: {
    borderColor: NEON.fuchsia,
    ...neonGlow(NEON.fuchsia, 12, 0.6),
  },
  menuNeonAmber: {
    borderColor: NEON.amber,
    ...neonGlow(NEON.amber, 12, 0.55),
  },
  menuNeonViolet: {
    borderColor: NEON.violet,
    ...neonGlow(NEON.violet, 12, 0.55),
  },
});
