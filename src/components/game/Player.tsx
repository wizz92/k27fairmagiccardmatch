import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useGame } from '../../context/GameContext';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { store } from '../../store/store';
import {
  setGameOver,
  deactivatePowerup,
  incCoins,
  collectCoin,
  increaseSpeed,
  incCombo,
  resetCombo,
  activatePowerup,
  appendScore,
  updatePowerupTime,
} from '../../store/gameSlice';
import { SKINS } from '../../constants/gameData';
import { sounds } from '../../managers/SoundManager';
import { SEGMENT_LENGTH } from './world/TrackSegment';

const LANE_POSITIONS = [-3, 0, 3];

/** Thin playing card: wide X, tall Y, thin Z (along track). */
const CARD_W = 0.88;
/** Taller silhouette while running (neutral upright pose reads clearer). */
const CARD_H = 1.24;
const CARD_T = 0.065;
/** Corner radius for RoundedBox: must stay < CARD_T / 2. */
const CARD_CORNER_R = 0.028;
/** Center gem on the camera-facing face (contrasts warm skin tones). */
const ACCENT_COLOR = '#22D3EE';
const JUMP_FEET_Y = 1.38;

const SKIN_COLORS = SKINS.reduce<Record<string, string>>((acc, skin) => {
  acc[skin.id] = skin.color;
  return acc;
}, {});

export function Player() {
  const meshRef = useRef<THREE.Group>(null);
  const tiltRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const { laneRef, jumpUntilRef, rollUntilRef, distanceRef } = useGame();

  const dispatch = useAppDispatch();
  const selectedSkin = useAppSelector((s) => s.game.selectedSkin);
  const gameOver = useAppSelector((s) => s.game.gameOver);
  const gameStarted = useAppSelector((s) => s.game.gameStarted);
  const runEpoch = useAppSelector((s) => s.game.runEpoch);
  const speed = useAppSelector((s) => s.game.speed);
  const activePowerup = useAppSelector((s) => s.game.activePowerup);
  const powerupTime = useAppSelector((s) => s.game.powerupTime);

  const showNotification = (_text: string, _color?: string) => {};

  const flashIntensity = useRef(0);
  const collisionCooldown = useRef(0);
  const nearMissCooldown = useRef(0);
  const knockbackVelocity = useRef(new THREE.Vector3(0, 0, 0));
  const deformation = useRef(new THREE.Vector3(1, 1, 1));
  const comboTimer = useRef(5);
  const lastSpeedBucket = useRef(0);
  /** Batched score — avoid ~60 Redux dispatches/sec (causes input lag / freezes on RN). */
  const scoreBuffer = useRef(0);
  const lastScoreFlushTime = useRef(-1);
  /** Batched powerup timer UI updates. */
  const powerupDtBuffer = useRef(0);

  const keepComboAlive = () => {
    comboTimer.current = 5;
  };

  const flushScoreBuffer = () => {
    if (scoreBuffer.current > 0) {
      dispatch(appendScore(scoreBuffer.current));
      scoreBuffer.current = 0;
    }
  };

  useEffect(() => {
    if (gameStarted) lastSpeedBucket.current = 0;
  }, [gameStarted]);

  useEffect(() => {
    if (!meshRef.current) return;
    meshRef.current.rotation.set(0, 0, 0);
    meshRef.current.position.y = 0;
    meshRef.current.scale.set(1, 1, 1);
    if (tiltRef.current) tiltRef.current.rotation.x = 0;
    knockbackVelocity.current.set(0, 0, 0);
    flashIntensity.current = 0;
    deformation.current.set(1, 1, 1);
    scoreBuffer.current = 0;
    powerupDtBuffer.current = 0;
    lastScoreFlushTime.current = -1;
  }, [runEpoch]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    if (!gameStarted && !gameOver) return;

    const g = store.getState().game;
    if (g.isPaused) {
      flushScoreBuffer();
      return;
    }

    const now = performance.now();
    const currentLane = laneRef.current;
    const isJumping = now < jumpUntilRef.current;
    const isRolling = now < rollUntilRef.current;

    const gg = store.getState().game;
    if (gg.activePowerup !== 'NONE' && gg.powerupTime > 0) {
      powerupDtBuffer.current += delta;
      const acc = powerupDtBuffer.current;
      const wouldEnd = gg.powerupTime - acc <= 0;
      if (acc >= 0.12 || wouldEnd) {
        const prevT = gg.powerupTime;
        dispatch(updatePowerupTime(acc));
        powerupDtBuffer.current = 0;
        const after = store.getState().game;
        if (prevT > 0 && after.activePowerup === 'NONE') {
          void sounds.play('shield_break');
        }
      }
    } else {
      powerupDtBuffer.current = 0;
    }

    if (gameOver) {
      flushScoreBuffer();
      meshRef.current.position.addScaledVector(knockbackVelocity.current, delta);
      knockbackVelocity.current.y -= 30 * delta;
      knockbackVelocity.current.z -= knockbackVelocity.current.z * 2 * delta;
      if (meshRef.current.position.y < 0.08) {
        meshRef.current.position.y = 0.08;
        knockbackVelocity.current.y *= -0.5;
        knockbackVelocity.current.z *= 0.5;
      }
      meshRef.current.rotation.x += knockbackVelocity.current.z * 0.1 * delta;
      return;
    }

    if (g.combo > 0) {
      comboTimer.current -= delta;
      if (comboTimer.current <= 0) dispatch(resetCombo());
    }

    distanceRef.current += speed * delta;
    const totalDist = distanceRef.current;

    const bucket = Math.floor(totalDist / 200);
    if (bucket > lastSpeedBucket.current && bucket > 0) {
      lastSpeedBucket.current = bucket;
      dispatch(increaseSpeed(0.3));
    }

    const targetFOV = Math.min(100, 75 + (speed - 15) * 0.8);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFOV, delta * 2);
      camera.updateProjectionMatrix();
    }

    const targetX = LANE_POSITIONS[currentLane];
    const laneSnap = 1 - Math.exp(-22 * delta);
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, laneSnap);
    meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, 0, 1 - Math.exp(-14 * delta));

    const diff = targetX - meshRef.current.position.x;
    meshRef.current.rotation.z = THREE.MathUtils.lerp(
      meshRef.current.rotation.z,
      -diff * 0.75,
      1 - Math.exp(-14 * delta)
    );

    let feetY = 0;
    if (isJumping) feetY = JUMP_FEET_Y;
    else if (isRolling) feetY = 0;
    else feetY = 0;

    meshRef.current.position.y = THREE.MathUtils.lerp(
      meshRef.current.position.y,
      feetY,
      1 - Math.exp(-20 * delta)
    );
    if (!isJumping && !isRolling) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 15) * 0.045;
    }

    deformation.current.x = THREE.MathUtils.lerp(deformation.current.x, 1, 10 * delta);
    deformation.current.y = THREE.MathUtils.lerp(deformation.current.y, 1, 10 * delta);
    deformation.current.z = THREE.MathUtils.lerp(deformation.current.z, 1, 10 * delta);

    if (flashIntensity.current > 0) {
      flashIntensity.current = THREE.MathUtils.lerp(flashIntensity.current, 0, 10 * delta);
      if (flashIntensity.current < 0.05) flashIntensity.current = 0;
    }
    const flashScale = 1 + flashIntensity.current * 0.3;
    meshRef.current.scale.x = deformation.current.x * flashScale;
    meshRef.current.scale.y = deformation.current.y * flashScale;
    meshRef.current.scale.z = deformation.current.z * flashScale;

    const targetTilt = isRolling ? Math.PI / 2 : 0;
    if (tiltRef.current) {
      tiltRef.current.rotation.x = THREE.MathUtils.lerp(
        tiltRef.current.rotation.x,
        targetTilt,
        1 - Math.exp(-18 * delta)
      );
    }

    if (collisionCooldown.current > 0) {
      collisionCooldown.current -= delta;
      if (collisionCooldown.current < 0) collisionCooldown.current = 0;
    }
    if (nearMissCooldown.current > 0) {
      nearMissCooldown.current -= delta;
      if (nearMissCooldown.current < 0) nearMissCooldown.current = 0;
    }

    const currentSegment = Math.round(totalDist / SEGMENT_LENGTH);
    const distFromCenter = totalDist - currentSegment * SEGMENT_LENGTH;

    if (Math.abs(distFromCenter) < 5 && currentSegment > 2) {
      const seed = currentSegment * 9301 + 49297;
      const random = (offset: number) => {
        const x = Math.sin(seed + offset) * 10000;
        return x - Math.floor(x);
      };

      const r = random(0);
      const obstacleLane = Math.floor(random(1) * 3) as 0 | 1 | 2;

      const storeState = store.getState().game;

      if (r < 0.89 && r >= 0.84) {
        if (currentLane === obstacleLane && Math.abs(distFromCenter) < 1) {
          const pVal = random(2);
          let powerType: 'SHIELD' | 'MAGNET' | 'SCORE_X2' | 'PHASE_SHIFT' = 'SHIELD';
          if (pVal < 0.25) powerType = 'SHIELD';
          else if (pVal < 0.5) powerType = 'MAGNET';
          else if (pVal < 0.75) powerType = 'SCORE_X2';
          else powerType = 'PHASE_SHIFT';

          dispatch(activatePowerup(powerType));
          showNotification(powerType, '#00d2d3');
          flashIntensity.current = 1;
          void sounds.play('shield_break');
        }
      } else if (r < 0.84) {
        if (currentLane === obstacleLane && collisionCooldown.current <= 0 && activePowerup !== 'PHASE_SHIFT') {
          let hit = false;
          let damage = 0;
          let knock = 0;
          let inDanger = false;

          if (r < 0.12) {
            if (Math.abs(distFromCenter) < 1) {
              inDanger = true;
              if (!isJumping) {
                hit = true;
                damage = 20;
                knock = 5;
              }
            }
          } else if (r < 0.24) {
            if (Math.abs(distFromCenter) < 3.2) {
              hit = true;
              damage = 30;
              knock = 10;
            }
          } else if (r < 0.36) {
            if (Math.abs(distFromCenter) < 1) {
              inDanger = true;
              if (!isRolling && !isJumping) {
                hit = true;
                damage = 20;
                knock = 2;
              }
            }
          } else if (r < 0.48) {
            if (Math.abs(distFromCenter) < 1) {
              inDanger = true;
              if (!isJumping) {
                hit = true;
                damage = 10;
                knock = 2;
              }
            }
          } else if (r < 0.6) {
            if (Math.abs(distFromCenter) < 1) {
              hit = true;
              damage = 30;
              knock = 5;
            }
          } else if (r < 0.72) {
            if (Math.abs(distFromCenter) < 1) {
              inDanger = true;
              if (!isJumping) {
                hit = true;
                damage = 10;
                knock = 2;
              }
            }
          } else if (r < 0.84) {
            const t = state.clock.elapsedTime;
            const mineOffset = Math.sin(t * 2) * 2;
            const mineX = LANE_POSITIONS[obstacleLane] + mineOffset;
            if (Math.abs(meshRef.current.position.x - mineX) < 0.8 && Math.abs(distFromCenter) < 1) {
              hit = true;
              damage = 40;
              knock = 8;
            }
          }

          if (hit) {
            if (activePowerup === 'SHIELD') {
              dispatch(deactivatePowerup());
              collisionCooldown.current = 1.5;
              flashIntensity.current = 2;
              void sounds.play('shield_break');
            } else {
              flushScoreBuffer();
              dispatch(setGameOver(true));
              knockbackVelocity.current.set(0, damage > 20 ? 8 : 4, damage);
              void sounds.play('crash');
            }
          } else if (inDanger && nearMissCooldown.current <= 0) {
            dispatch(incCombo());
            keepComboAlive();
            showNotification('Nice!', '#2ecc71');
            nearMissCooldown.current = 0.5;
          }
        }
      }

      if (r >= 0.89) {
        const skin = SKINS.find((s) => s.id === storeState.selectedSkin);
        const magRange = 1;
        const pickupRadius = 1.5 * magRange;
        const pickupRadiusSq = pickupRadius * pickupRadius;

        [-2, 0, 2].forEach((offset, idx) => {
          const dz = distFromCenter - offset;
          if (Math.abs(dz) < 2.5) {
            const coinId = `${currentSegment}-${obstacleLane}-${idx}`;
            if (!storeState.collectedCoins[coinId]) {
              let shouldCollect = false;
              if (activePowerup === 'MAGNET') {
                shouldCollect = true;
              } else {
                const coinX = LANE_POSITIONS[obstacleLane];
                const playerX = meshRef.current!.position.x;
                const dx = playerX - coinX;
                const distSq = dx * dx + dz * dz;
                if (distSq < pickupRadiusSq) shouldCollect = true;
                else if (currentLane === obstacleLane && Math.abs(dz) < 1) shouldCollect = true;
              }
              if (shouldCollect) {
                dispatch(incCoins(1));
                keepComboAlive();
                dispatch(collectCoin(coinId));
                flashIntensity.current = 1;
                void sounds.play('collect');
              }
            }
          }
        });
      }
    }

    const multiplier = activePowerup === 'SCORE_X2' ? 2 : 1;
    const scoreIncrement = speed * delta * multiplier;
    scoreBuffer.current += scoreIncrement;
    const t = state.clock.elapsedTime;
    if (lastScoreFlushTime.current < 0) lastScoreFlushTime.current = t;
    if (t - lastScoreFlushTime.current >= 0.1) {
      flushScoreBuffer();
      lastScoreFlushTime.current = t;
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX * 0.5, 5 * delta);
    camera.lookAt(targetX * 0.2, 1, meshRef.current.position.z - 5);
  });

  const skinColor = SKIN_COLORS[selectedSkin] || SKINS[0].color;
  const opacity = activePowerup === 'PHASE_SHIFT' ? 0.3 : 1;
  const isGhost = activePowerup === 'PHASE_SHIFT';

  return (
    <group ref={meshRef} position={[0, 0, 0]}>
      <group ref={tiltRef}>
        <RoundedBox
          position={[0, CARD_H / 2, 0]}
          args={[CARD_W, CARD_H, CARD_T]}
          radius={CARD_CORNER_R}
          smoothness={5}
        >
          <meshStandardMaterial
            color={gameOver ? '#555' : skinColor}
            emissive={skinColor}
            emissiveIntensity={isGhost ? 0.2 : 0.5}
            transparent={isGhost}
            opacity={opacity}
            wireframe={isGhost}
          />
        </RoundedBox>

        <mesh position={[0, CARD_H / 2, CARD_T / 2 + 0.014]} renderOrder={1}>
          <circleGeometry args={[0.17, 40]} />
          <meshStandardMaterial
            color={gameOver ? '#64748B' : ACCENT_COLOR}
            emissive={gameOver ? '#334155' : ACCENT_COLOR}
            emissiveIntensity={isGhost ? 0.15 : 0.75}
            transparent={isGhost}
            opacity={opacity}
          />
        </mesh>

        <RoundedBox
          position={[0, CARD_H * 0.42, -CARD_T / 2 - 0.002]}
          args={[CARD_W * 0.72, CARD_H * 0.14, 0.02]}
          radius={0.008}
          smoothness={4}
        >
          <meshBasicMaterial color="#F8FAFC" transparent opacity={0.92} />
        </RoundedBox>

        {activePowerup === 'SHIELD' && (
          <mesh position={[0, CARD_H * 0.55, 0]}>
            <sphereGeometry args={[1.05, 16, 16]} />
            <meshBasicMaterial color="#3B82F6" transparent opacity={0.2} wireframe />
          </mesh>
        )}
      </group>
    </group>
  );
}
